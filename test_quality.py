import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from quality import audit, publish

BASE = Path(__file__).resolve().parents[1]


class QualityTest(unittest.TestCase):
    def test_sample(self):
        summary, tables = audit(BASE / "data/customers.csv", BASE / "data/master_accounts.csv")
        self.assertEqual(summary["input_rows"], 18)
        self.assertEqual(summary["accepted_rows"], 13)
        self.assertEqual(summary["rejected_rows"], 5)
        self.assertEqual(summary["quality_score"], 95.14)
        self.assertEqual(summary["issue_count"], 7)
        self.assertEqual(summary["reconciliation_exceptions"], 3)
        clean = tables["clean_customers"]
        self.assertTrue(clean.customer_id.is_unique)
        self.assertEqual(int(clean.loc[clean.customer_id.eq("C002"), "credit_limit"].iloc[0]), 70000)
        with TemporaryDirectory() as temp:
            root = Path(temp)
            publish(summary, tables, root / "outputs", root / "docs")
            self.assertTrue((root / "outputs/quality_report.xlsx").is_file())
            self.assertTrue((root / "docs/data.js").is_file())


if __name__ == "__main__":
    unittest.main()
