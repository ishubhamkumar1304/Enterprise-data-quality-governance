window.QUALITY_DATA = {
  "summary": {
    "input_rows": 18,
    "accepted_rows": 13,
    "rejected_rows": 5,
    "quality_score": 95.14,
    "issue_count": 7,
    "matched_accounts": 11,
    "reconciliation_exceptions": 3
  },
  "rule_summary": [
    {
      "rule": "Completeness",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    },
    {
      "rule": "Identifier",
      "passed": 18,
      "failed": 0,
      "pass_pct": 100.0
    },
    {
      "rule": "Email format",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    },
    {
      "rule": "Region",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    },
    {
      "rule": "Account status",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    },
    {
      "rule": "Credit limit",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    },
    {
      "rule": "Update date",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    },
    {
      "rule": "Uniqueness",
      "passed": 17,
      "failed": 1,
      "pass_pct": 94.44
    }
  ],
  "quality_issues": [
    {
      "source_row": 14,
      "customer_id": "C012",
      "rule": "Completeness",
      "description": "All required fields populated"
    },
    {
      "source_row": 13,
      "customer_id": "C011",
      "rule": "Email format",
      "description": "Email has basic address structure"
    },
    {
      "source_row": 15,
      "customer_id": "C013",
      "rule": "Region",
      "description": "Region belongs to approved list"
    },
    {
      "source_row": 15,
      "customer_id": "C013",
      "rule": "Account status",
      "description": "Status belongs to approved list"
    },
    {
      "source_row": 15,
      "customer_id": "C013",
      "rule": "Credit limit",
      "description": "Finite, non-negative numeric credit limit"
    },
    {
      "source_row": 16,
      "customer_id": "C014",
      "rule": "Update date",
      "description": "Valid ISO calendar date"
    },
    {
      "source_row": 3,
      "customer_id": "C002",
      "rule": "Uniqueness",
      "description": "One current valid record per customer ID"
    }
  ],
  "reconciliation": [
    {
      "customer_id": "C001",
      "credit_limit_source": 50000,
      "credit_limit_master": 50000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C002",
      "credit_limit_source": 70000,
      "credit_limit_master": 70000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C003",
      "credit_limit_source": 45000,
      "credit_limit_master": 45000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C004",
      "credit_limit_source": 25000,
      "credit_limit_master": 25000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C005",
      "credit_limit_source": 75000,
      "credit_limit_master": 75000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C006",
      "credit_limit_source": 35000,
      "credit_limit_master": 35000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C007",
      "credit_limit_source": 30000,
      "credit_limit_master": 30000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C008",
      "credit_limit_source": 20000,
      "credit_limit_master": 20000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C009",
      "credit_limit_source": 60000,
      "credit_limit_master": 59000,
      "difference": 1000,
      "status": "Value mismatch"
    },
    {
      "customer_id": "C010",
      "credit_limit_source": 40000,
      "credit_limit_master": 40000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C015",
      "credit_limit_source": 42000,
      "credit_limit_master": 42000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C016",
      "credit_limit_source": 38000,
      "credit_limit_master": 38000,
      "difference": 0,
      "status": "Matched"
    },
    {
      "customer_id": "C017",
      "credit_limit_source": 54000,
      "credit_limit_master": null,
      "difference": null,
      "status": "Missing in master"
    },
    {
      "customer_id": "C018",
      "credit_limit_source": null,
      "credit_limit_master": 24000,
      "difference": null,
      "status": "Missing in source"
    }
  ]
};
