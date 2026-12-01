-- Import the two CSV files using SSMS Import Data, adding source_row as a unique value.
-- Examples of completeness, uniqueness, domain validation and reconciliation.
SELECT source_row, customer_id
FROM dbo.CustomerStaging
WHERE NULLIF(TRIM(customer_id), '') IS NULL
   OR NULLIF(TRIM(customer_name), '') IS NULL
   OR NULLIF(TRIM(email), '') IS NULL
   OR NULLIF(TRIM(region), '') IS NULL
   OR NULLIF(TRIM(account_status), '') IS NULL
   OR NULLIF(TRIM(credit_limit), '') IS NULL
   OR NULLIF(TRIM(updated_at), '') IS NULL;

SELECT customer_id, COUNT(*) AS occurrence_count
FROM dbo.CustomerStaging
GROUP BY customer_id HAVING COUNT(*) > 1;

SELECT source_row, customer_id, region, account_status, credit_limit, updated_at
FROM dbo.CustomerStaging
WHERE region NOT IN ('North','South','East','West')
   OR account_status NOT IN ('Active','Inactive')
   OR TRY_CONVERT(decimal(18,2),credit_limit) IS NULL
   OR TRY_CONVERT(decimal(18,2),credit_limit) < 0
   OR TRY_CONVERT(date,updated_at,23) IS NULL;

-- Reference reconciliation after filtering valid records and selecting the latest.
WITH eligible AS (
    SELECT *, ROW_NUMBER() OVER (
        PARTITION BY customer_id ORDER BY TRY_CONVERT(date,updated_at,23) DESC, source_row
    ) AS priority
    FROM dbo.CustomerStaging
    WHERE customer_id LIKE 'C[0-9][0-9][0-9]'
      AND NULLIF(TRIM(customer_name),'') IS NOT NULL
      AND email LIKE '%_@_%._%'
      AND region IN ('North','South','East','West')
      AND account_status IN ('Active','Inactive')
      AND TRY_CONVERT(decimal(18,2),credit_limit) BETWEEN 0 AND 1000000000000
      AND TRY_CONVERT(date,updated_at,23) IS NOT NULL
), current_customers AS (
    SELECT customer_id, TRY_CONVERT(decimal(18,2),credit_limit) AS credit_limit
    FROM eligible WHERE priority=1
)
SELECT COALESCE(c.customer_id,m.customer_id) AS customer_id,
       c.credit_limit AS source_limit, m.credit_limit AS master_limit,
       c.credit_limit-m.credit_limit AS difference,
       CASE WHEN c.customer_id IS NULL THEN 'Missing in source'
            WHEN m.customer_id IS NULL THEN 'Missing in master'
            WHEN c.credit_limit<>m.credit_limit THEN 'Value mismatch'
            ELSE 'Matched' END AS reconciliation_status
FROM current_customers c
FULL OUTER JOIN dbo.MasterAccount m ON c.customer_id=m.customer_id;
