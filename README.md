# Power BI setup

Import the CSV files in outputs with Get Data > Text/CSV. Use separate report tables for rule_summary, quality_issues, reconciliation and clean_customers; they have different grains and do not need relationships for this report.

## Measures

```DAX
Checks Passed = SUM(rule_summary[passed])
Checks Failed = SUM(rule_summary[failed])
Quality Score = DIVIDE([Checks Passed], [Checks Passed] + [Checks Failed])
Accepted Records = COUNTROWS(clean_customers)
Reconciliation Exceptions = CALCULATE(COUNTROWS(reconciliation), reconciliation[status] <> "Matched")
```

Format Quality Score as percentage with two decimals. Add KPI cards, a rule pass-rate bar chart, an issue table and a reconciliation status chart. Use rule and status slicers on their corresponding tables. Refresh after re-running the Python pipeline.

The repository contains tested CSV reports and a browser dashboard. A Power BI PBIX file and execution in Power BI Desktop are outside the verified demo.
