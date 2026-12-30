-- 这里只做 SQL/HiveQL 语法展示。
-- 本地沙盒没有启动 MySQL / Hive / Presto，不会真正执行。

CREATE DATABASE IF NOT EXISTS learning;
USE learning;

CREATE TABLE IF NOT EXISTS ods_operation (
  id INT,
  operation_name STRING,
  status STRING,
  real_start STRING
)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY '\t'
STORED AS TEXTFILE;

-- 在虚拟实验平台里加载数据后：
-- SELECT status, COUNT(*) AS cnt
-- FROM ods_operation
-- GROUP BY status
-- ORDER BY cnt DESC;
