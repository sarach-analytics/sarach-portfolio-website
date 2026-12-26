-- ============================================================================
-- Volve Field Upstream E&P Data Mart — BigQuery DDL, Dataform Gold Mart & DQ
-- Author: Sarach Sriklab (sarach.srik@gmail.com)
-- Reference Model: Equinor Volve Public Field Structure (North Sea, 2008-2016)
-- BI Consumers: Microsoft Power BI & TIBCO Spotfire (Single Gold Contract)
-- ============================================================================

-- 1. FACT TABLE: Partitioned by prod_date, Clustered by well_id & field_id
--    Grain: 1 row per producer well_sk per operating day
CREATE TABLE IF NOT EXISTS `ep_warehouse.fact_daily_well_production` (
  prod_date          DATE NOT NULL,
  well_sk            STRING NOT NULL,
  well_id            STRING NOT NULL,
  field_id           STRING NOT NULL,
  on_stream_hrs      NUMERIC(5,2),
  oil_vol_bbl        NUMERIC(12,2),
  gas_vol_mscf       NUMERIC(12,2),
  water_vol_bbl      NUMERIC(12,2),
  avg_downhole_p_bar NUMERIC(8,2),
  loaded_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP()
)
PARTITION BY prod_date
CLUSTER BY well_id, field_id
OPTIONS (
  description = "Gold fact table: 1 row per producer well per operating day (Volve Field)",
  require_partition_filter = TRUE
);

-- 2. DIMENSION TABLE (SCD TYPE 2): Preserves historical well status & shut-in windows
CREATE TABLE IF NOT EXISTS `ep_warehouse.dim_well` (
  well_sk         STRING NOT NULL,
  well_id         STRING NOT NULL,
  well_type       STRING NOT NULL,
  well_status     STRING NOT NULL,
  completion_zone STRING,
  valid_from      DATE NOT NULL,
  valid_to        DATE,
  is_current      BOOL NOT NULL
);

-- 3. GOLD DATA MART: Volume-Weighted E&P KPIs (Single Source of Truth)
--    Prevents averaging daily percentages across wells or months.
CREATE OR REPLACE TABLE `ep_warehouse.mart_well_decline_curve`
PARTITION BY prod_month
CLUSTER BY well_id AS
SELECT
  DATE_TRUNC(f.prod_date, MONTH)                                       AS prod_month,
  w.well_id,
  w.completion_zone,
  ROUND(SUM(f.oil_vol_bbl), 1)                                         AS total_oil_bbl,
  ROUND(SUM(f.oil_vol_bbl) / COUNT(DISTINCT f.prod_date), 1)           AS avg_oil_bopd,
  ROUND(SUM(f.gas_vol_mscf) / (COUNT(DISTINCT f.prod_date) * 1000), 2) AS avg_gas_mmscfd,
  ROUND(100.0 * SAFE_DIVIDE(
    SUM(f.water_vol_bbl),
    NULLIF(SUM(f.oil_vol_bbl + f.water_vol_bbl), 0)
  ), 2)                                                                AS water_cut_pct,
  ROUND(SAFE_DIVIDE(SUM(f.gas_vol_mscf) * 1000, SUM(f.oil_vol_bbl)), 0) AS gor_scf_stb,
  ROUND(SUM(f.on_stream_hrs), 2)                                       AS total_on_stream_hrs,
  COUNT(*) * 24.0                                                      AS calendar_hrs,
  ROUND(100.0 * SAFE_DIVIDE(SUM(f.on_stream_hrs), COUNT(*) * 24.0), 2)  AS uptime_pct,
  ROUND(SUM(
    CASE
      WHEN d.is_turnaround_window = FALSE AND f.on_stream_hrs < 24
      THEN SAFE_DIVIDE(f.oil_vol_bbl, NULLIF(f.on_stream_hrs, 0)) * (24.0 - f.on_stream_hrs)
      ELSE 0
    END
  ), 0)                                                                AS deferred_oil_bbl
FROM `ep_warehouse.fact_daily_well_production` f
JOIN `ep_warehouse.dim_well` w
  ON f.well_sk = w.well_sk
JOIN `ep_warehouse.dim_date` d
  ON f.prod_date = d.date_key
WHERE f.prod_date BETWEEN DATE '2008-02-01' AND DATE '2016-09-30'
  AND w.well_type = 'Producer'
GROUP BY 1, 2, 3;

-- 4. PRE-BI DATA QUALITY ASSERTION (Dataform / dbt Assertion Contract)
--    Any returned row fails the pipeline before Power BI / Spotfire refresh.
SELECT
  prod_date,
  well_id,
  CASE
    WHEN on_stream_hrs < 0 OR on_stream_hrs > 24 THEN 'INVALID_ON_STREAM_HOURS'
    WHEN oil_vol_bbl < 0 OR water_vol_bbl < 0    THEN 'NEGATIVE_PRODUCTION_VOLUME'
    WHEN on_stream_hrs = 0 AND oil_vol_bbl > 10  THEN 'VOLUME_REPORTED_WHILE_SHUT_IN'
    WHEN well_sk IS NULL                         THEN 'ORPHAN_WELL_FOREIGN_KEY'
  END AS dq_violation
FROM `ep_warehouse.fact_daily_well_production`
WHERE prod_date BETWEEN DATE '2008-02-01' AND DATE '2016-09-30'
  AND (
    on_stream_hrs < 0 OR on_stream_hrs > 24
    OR oil_vol_bbl < 0 OR water_vol_bbl < 0
    OR (on_stream_hrs = 0 AND oil_vol_bbl > 10)
    OR well_sk IS NULL
  );

-- 5. SAMPLE ANALYTICAL QUERIES AGAINST GOLD MART
-- 5a. Cumulative Oil & Peak Water Cut by Well
SELECT
  well_id,
  ROUND(SUM(total_oil_bbl) / 1e6, 2) AS cum_mmstb,
  MAX(water_cut_pct)                 AS peak_wcut
FROM `ep_warehouse.mart_well_decline_curve`
WHERE prod_month BETWEEN DATE '2008-02-01' AND DATE '2016-09-01'
GROUP BY well_id
ORDER BY cum_mmstb DESC;

-- 5b. Hour-Weighted Uptime Below 90% Target & Unplanned Deferred Volume
SELECT
  well_id,
  ROUND(100.0 * SAFE_DIVIDE(SUM(total_on_stream_hrs), SUM(calendar_hrs)), 1) AS weighted_uptime_pct,
  SUM(deferred_oil_bbl)                                                      AS deferred_bbl
FROM `ep_warehouse.mart_well_decline_curve`
WHERE prod_month BETWEEN DATE '2008-02-01' AND DATE '2016-09-01'
GROUP BY well_id
HAVING SAFE_DIVIDE(SUM(total_on_stream_hrs), SUM(calendar_hrs)) < 0.90;
