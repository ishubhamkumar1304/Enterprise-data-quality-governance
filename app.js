"use strict";
const {summary, rule_summary, quality_issues, reconciliation} = window.QUALITY_DATA;
const byId = id => document.getElementById(id);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function renderKpis() {
  const metrics = [
    ["Quality score", summary.quality_score.toFixed(2)+"%", "Share of passed rule checks"],
    ["Accepted records", summary.accepted_rows, "of "+summary.input_rows+" source records"],
    ["Rejected records", summary.rejected_rows, summary.issue_count+" failed checks"],
    ["Reconciliation exceptions", summary.reconciliation_exceptions, summary.matched_accounts+" matched accounts"]
  ];
  metrics.forEach(([label,value,note]) => {
    const tile = element("article", undefined, "kpi");
    tile.append(element("div",label,"kpi-label"),element("div",value,"kpi-value"),element("div",note,"kpi-note"));
    byId("kpis").append(tile);
  });
}
function renderRules() {
  rule_summary.forEach(rule => {
    const row = element("div",undefined,"rule");
    const track = element("div",undefined,"track");
    const fill = element("div",undefined,"fill");
    fill.style.width = rule.pass_pct+"%";
    track.append(fill);
    row.append(element("span",rule.rule),track,element("strong",rule.pass_pct.toFixed(1)+"%"));
    byId("rule-bars").append(row);
    const option = element("option",rule.rule);
    option.value = rule.rule;
    byId("rule-filter").append(option);
  });
}
function tableRows(target, records, columns, badgeColumn) {
  target.replaceChildren();
  if (!records.length) {
    const row = element("tr"), cell = element("td","No matching records");
    cell.colSpan=columns.length; row.append(cell); target.append(row); return;
  }
  records.forEach(record => {
    const row=element("tr");
    columns.forEach(column => {
      const value=record[column];
      const display = value === null || value === "" ? "—" : typeof value==="number" && column.includes("limit") ? value.toLocaleString("en-IN") : String(value);
      const td=element("td");
      if(column===badgeColumn) td.append(element("span",display,"status"+(value==="Matched"?" good":"")));
      else td.textContent=display;
      row.append(td);
    });
    target.append(row);
  });
}
function renderIssues() {
  const value=byId("rule-filter").value;
  const records=quality_issues.filter(r=>!value||r.rule===value);
  tableRows(byId("issue-rows"),records,["source_row","customer_id","rule","description"],"rule");
  byId("issue-count").textContent=records.length+" of "+quality_issues.length+" exceptions";
}
function renderRecon() {
  const value=byId("status-filter").value;
  tableRows(byId("recon-rows"),reconciliation.filter(r=>!value||r.status===value),["customer_id","credit_limit_source","credit_limit_master","difference","status"],"status");
}
renderKpis();renderRules();renderIssues();renderRecon();
const acceptance=100*summary.accepted_rows/summary.input_rows;
byId("donut").style.background="conic-gradient(#168d91 "+acceptance+"%, #e3a36d "+acceptance+"%)";
byId("donut-value").textContent=acceptance.toFixed(1)+"%";
[["Accepted",summary.accepted_rows,"#168d91"],["Rejected",summary.rejected_rows,"#e3a36d"]].forEach(([label,count,color])=>{
  const item=element("span"),dot=element("i",undefined,"dot");dot.style.background=color;item.append(dot,document.createTextNode(label+" · "+count));byId("legend").append(item);
});
byId("rule-filter").addEventListener("change",renderIssues);
byId("status-filter").addEventListener("change",renderRecon);
