"""Validate and reconcile synthetic customer master data."""
import argparse
import json
from pathlib import Path
import pandas as pd

FIELDS = ["customer_id", "customer_name", "email", "region", "account_status", "credit_limit", "updated_at"]
REGIONS = {"North", "South", "East", "West"}
STATUSES = {"Active", "Inactive"}
RULES = {
    "Completeness": "All required fields populated",
    "Identifier": "Customer ID follows C + three digits",
    "Email format": "Email has basic address structure",
    "Region": "Region belongs to approved list",
    "Account status": "Status belongs to approved list",
    "Credit limit": "Finite, non-negative numeric credit limit",
    "Update date": "Valid ISO calendar date",
    "Uniqueness": "One current valid record per customer ID",
}
BASE = Path(__file__).resolve().parent


def load_csv(path, columns):
    frame = pd.read_csv(path, dtype="string")
    missing = set(columns) - set(frame.columns)
    if missing:
        raise ValueError(f"{path.name}: missing fields {sorted(missing)}")
    frame = frame[columns].apply(lambda column: column.str.strip().replace("", pd.NA))
    if frame.empty:
        raise ValueError(f"{path.name}: empty input")
    return frame


def audit(customers, master):
    data = load_csv(customers, FIELDS)
    ref = load_csv(master, ["customer_id", "credit_limit"])
    ref["credit_limit"] = pd.to_numeric(ref.credit_limit, errors="coerce")
    if (not ref.customer_id.str.fullmatch(r"C\d{3}", na=False).all()
            or ref.customer_id.duplicated().any() or not ref.credit_limit.between(0, 1e12).fillna(False).all()):
        raise ValueError("Reference dataset contains invalid IDs, duplicate IDs, or invalid credit limits")
    data["source_row"] = data.index + 2
    amount = pd.to_numeric(data.credit_limit, errors="coerce")
    dates = pd.to_datetime(data.updated_at, format="%Y-%m-%d", errors="coerce")
    checks = pd.DataFrame({
        "Completeness": data[FIELDS].notna().all(axis=1),
        "Identifier": data.customer_id.str.fullmatch(r"C\d{3}", na=False),
        "Email format": data.email.str.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", na=False),
        "Region": data.region.isin(REGIONS),
        "Account status": data.account_status.isin(STATUSES),
        "Credit limit": amount.between(0, 1e12),
        "Update date": dates.notna(),
    }).fillna(False)
    eligible = checks.all(axis=1)
    ranked = data.loc[eligible].assign(parsed_date=dates[eligible]).sort_values(
        ["parsed_date", "source_row"], ascending=[False, True])
    duplicate_indexes = ranked.index[ranked.customer_id.duplicated()]
    checks["Uniqueness"] = ~data.index.isin(duplicate_indexes)
    accepted = checks.all(axis=1)
    clean = data.loc[accepted].copy()
    clean["credit_limit"] = amount[accepted]
    issues = []
    for rule, passed in checks.items():
        for idx in data.index[~passed]:
            issues.append({"source_row": int(data.at[idx, "source_row"]), "customer_id": data.at[idx, "customer_id"] if pd.notna(data.at[idx, "customer_id"]) else "", "rule": rule, "description": RULES[rule]})
    issue_frame = pd.DataFrame(issues, columns=["source_row", "customer_id", "rule", "description"])
    stats = pd.DataFrame([{"rule": rule, "passed": int(passed.sum()), "failed": int((~passed).sum()), "pass_pct": round(100 * passed.mean(), 2)} for rule, passed in checks.items()])
    reconcile = clean[["customer_id", "credit_limit"]].merge(ref, on="customer_id", how="outer", suffixes=("_source", "_master"), indicator=True)
    reconcile["difference"] = reconcile.credit_limit_source - reconcile.credit_limit_master
    reconcile["status"] = "Matched"
    reconcile.loc[reconcile._merge.eq("left_only"), "status"] = "Missing in master"
    reconcile.loc[reconcile._merge.eq("right_only"), "status"] = "Missing in source"
    reconcile.loc[reconcile._merge.eq("both") & reconcile.difference.abs().gt(0.005), "status"] = "Value mismatch"
    reconcile = reconcile.drop(columns="_merge")
    summary = {"input_rows": len(data), "accepted_rows": int(accepted.sum()), "rejected_rows": int((~accepted).sum()), "quality_score": round(100 * checks.to_numpy(dtype=bool).mean(), 2), "issue_count": len(issues), "matched_accounts": int(reconcile.status.eq("Matched").sum()), "reconciliation_exceptions": int(reconcile.status.ne("Matched").sum())}
    return summary, {"clean_customers": clean, "rejected_customers": data.loc[~accepted], "quality_issues": issue_frame, "rule_summary": stats, "reconciliation": reconcile}


def publish(summary, tables, output, docs):
    output.mkdir(parents=True, exist_ok=True)
    docs.mkdir(parents=True, exist_ok=True)
    for name, frame in tables.items():
        frame.to_csv(output / f"{name}.csv", index=False)
    (output / "summary.json").write_text(json.dumps(summary, indent=2))
    with pd.ExcelWriter(output / "quality_report.xlsx", engine="openpyxl") as writer:
        pd.DataFrame([summary]).to_excel(writer, sheet_name="Overview", index=False)
        for name, frame in tables.items():
            frame.to_excel(writer, sheet_name=name[:31], index=False)
        from openpyxl.styles import Font, PatternFill
        for sheet in writer.book.worksheets:
            sheet.freeze_panes = "A2"
            sheet.auto_filter.ref = sheet.dimensions
            for cell in sheet[1]:
                cell.fill = PatternFill("solid", fgColor="143C56")
                cell.font = Font(color="FFFFFF", bold=True)
            for row in sheet.iter_rows(min_row=2):
                for cell in row:
                    if cell.data_type == "f":
                        cell.data_type = "s"
            for column in sheet.columns:
                sheet.column_dimensions[column[0].column_letter].width = min(58, max(13, max(len(str(cell.value or "")) for cell in column) + 3))
    payload = {"summary": summary}
    for name in ["rule_summary", "quality_issues", "reconciliation"]:
        payload[name] = json.loads(tables[name].to_json(orient="records"))
    (docs / "data.js").write_text("window.QUALITY_DATA = " + json.dumps(payload, indent=2) + ";\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--customers", type=Path, default=BASE / "data/customers.csv")
    parser.add_argument("--master", type=Path, default=BASE / "data/master_accounts.csv")
    parser.add_argument("--output", type=Path, default=BASE / "outputs")
    parser.add_argument("--docs", type=Path, default=BASE / "docs")
    args = parser.parse_args()
    summary, tables = audit(args.customers, args.master)
    publish(summary, tables, args.output, args.docs)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
