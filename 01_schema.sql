-- Microsoft SQL Server demo schema. Run in a dedicated database.
CREATE TABLE dbo.CustomerStaging (
    source_row int PRIMARY KEY,
    customer_id nvarchar(20),
    customer_name nvarchar(120),
    email nvarchar(200),
    region nvarchar(30),
    account_status nvarchar(30),
    credit_limit nvarchar(30),
    updated_at nvarchar(30)
);
CREATE TABLE dbo.MasterAccount (
    customer_id nvarchar(20) PRIMARY KEY,
    credit_limit decimal(18,2) NOT NULL CHECK (credit_limit >= 0)
);
