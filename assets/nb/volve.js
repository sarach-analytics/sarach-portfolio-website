/* =====================================================================
   Volve Field Interactive Oil & Gas Data Mart Studio (assets/nb/volve.js)
   Modeled on Equinor Volve Field (North Sea, 5 Producer Wells, 2008-2016)
   Zero external chart dependencies — crisp interactive SVG + Star Schema ERD
   ===================================================================== */
(function () {
  'use strict';

  function t(en, th) { return (window.NB && window.NB.lang() === 'th') ? th : en; }

  /* Representative annual telemetry modeled on Equinor Volve Field public history (~63.1 MMSTB) */
  var YEARS = [2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016];
  var WELLS = {
    'F-12': {
      name: 'NO 15/9-F-12', role: 'Primary Producer', status: 'Decommissioned 2016', cumMmstb: 27.6, avgUptime: 94.6,
      oil:    [14200, 19600, 16400, 11800, 8400, 6100, 4400, 2900, 1800],
      gas:    [11.8,  16.4,  14.2,  10.3,  7.4,  5.5,  4.0,  2.7,  1.7],
      wcut:   [4,     16,    34,    52,    66,   76,   83,   88,   91],
      uptime: [92.1,  96.4,  95.8,  94.9,  95.2, 94.1, 93.8, 94.5, 94.6],
      noteEn: 'Workhorse producer contributing ~44% of total field recovery; water breakthrough accelerated after 2010.',
      noteTh: 'หลุมหลักที่ผลิตน้ำมันเกือบ 44% ของทั้งแหล่ง เริ่มมีน้ำปนพุ่งสูงขึ้นชัดเจนหลังปี 2010'
    },
    'F-14': {
      name: 'NO 15/9-F-14', role: 'Core Producer', status: 'Decommissioned 2016', cumMmstb: 24.8, avgUptime: 93.2,
      oil:    [9800,  16800, 15200, 11400, 8200, 5900, 4100, 2700, 1600],
      gas:    [8.2,   14.1,  13.1,  9.9,   7.1,  5.2,  3.7,  2.5,  1.5],
      wcut:   [6,     21,    39,    57,    71,   80,   86,   90,   93],
      uptime: [90.4,  95.1,  94.8,  93.2,  94.0, 92.6, 91.9, 93.4, 93.2],
      noteEn: 'Second largest producer; paired closely with water injector F-4 to sustain reservoir pressure.',
      noteTh: 'หลุมผลิตใหญ่อันดับ 2 ทำงานควบคู่กับหลุมอัดน้ำ F-4 เพื่อรักษาแรงดันในชั้นหิน'
    },
    'F-11': {
      name: 'NO 15/9-F-11', role: 'Late-Life Producer', status: 'Online Jul 2013', cumMmstb: 7.2, avgUptime: 91.8,
      oil:    [0,     0,     0,     0,     0,    6800, 6200, 4600, 3100],
      gas:    [0,     0,     0,     0,     0,    6.1,  5.7,  4.3,  2.9],
      wcut:   [0,     0,     0,     0,     0,    12,   28,   46,   61],
      uptime: [0,     0,     0,     0,     0,    88.4, 93.2, 93.5, 92.1],
      noteEn: 'Infill producer drilled in 2013 to unlock bypassed attic oil and extend field economic life.',
      noteTh: 'หลุมเจาะเสริมปี 2013 เพื่อดึงน้ำมันที่ตกค้างในโซนบน ช่วยยืดอายุเชิงพาณิชย์ของแหล่งผลิต'
    },
    'F-15 D': {
      name: 'NO 15/9-F-15 D', role: 'Sidetrack Producer', status: 'Online Jan 2014', cumMmstb: 2.4, avgUptime: 87.9,
      oil:    [0,     0,     0,     0,     0,    0,    2900, 2100, 1450],
      gas:    [0,     0,     0,     0,     0,    0,    2.6,  1.9,  1.4],
      wcut:   [0,     0,     0,     0,     0,    0,    19,   38,   54],
      uptime: [0,     0,     0,     0,     0,    0,    84.2, 89.8, 89.7],
      noteEn: 'Lower uptime (87.9%) due to 2014 ESP / choke interventions; prime candidate for downtime root-cause mart.',
      noteTh: 'Uptime ต่ำสุดในกลุ่ม (87.9%) จากการหยุดซ่อมบำรุงช่วงปี 2014 เป็นเคสเด่นสำหรับวิเคราะห์ Deferred Production'
    },
    'F-1 C': {
      name: 'NO 15/9-F-1 C', role: 'Flank Producer', status: 'Shut-in Apr 2016', cumMmstb: 1.1, avgUptime: 89.4,
      oil:    [0,     0,     0,     0,     0,    0,    1650, 980,  420],
      gas:    [0,     0,     0,     0,     0,    0,    1.5,  0.9,  0.4],
      wcut:   [0,     0,     0,     0,     0,    0,    42,   69,   84],
      uptime: [0,     0,     0,     0,     0,    0,    91.0, 90.2, 87.0],
      noteEn: 'Rapid flank water encroachment pushed Water Cut to 84% before economic shut-in in 2016.',
      noteTh: 'น้ำจากขอบแหล่งไหลเข้าเร็ว ดัน Water Cut แตะ 84% ก่อนปิดหลุมเชิงเศรษฐศาสตร์ในปี 2016'
    }
  };

  var SCHEMA = {
    fact_daily_well_production: {
      badge: 'FACT TABLE · BIGQUERY PARTITIONED',
      grainEn: '1 row per well_sk × operating_date (prod_date). Partitioned by prod_date, Clustered by well_id, field_id.',
      grainTh: '1 แถวต่อหลุมผลิต (well_sk) × วันผลิต (prod_date) แบ่ง Partition ตามวันที่ และ Cluster ตาม well_id, field_id',
      cols: [
        ['prod_date', 'DATE', 'PK / Partition Key (daily)'],
        ['well_sk', 'STRING', 'FK → dim_well (SCD Type 2 surrogate key)'],
        ['field_id', 'STRING', 'FK → dim_field (Cluster key)'],
        ['on_stream_hrs', 'NUMERIC(5,2)', 'Hours producing (assert 0..24)'],
        ['oil_vol_bbl', 'NUMERIC(12,2)', 'Daily oil produced (STB/BOPD)'],
        ['gas_vol_mscf', 'NUMERIC(12,2)', 'Daily gas produced (MSCF)'],
        ['water_vol_bbl', 'NUMERIC(12,2)', 'Daily produced water (BWPD)'],
        ['avg_downhole_p_bar', 'NUMERIC(8,2)', 'Downhole pressure gauge (bar)']
      ]
    },
    dim_well: {
      badge: 'DIMENSION · SCD TYPE 2',
      grainEn: 'Tracks lifecycle state changes (Producer → Workover → Shut-in) without overwriting historical reporting.',
      grainTh: 'เก็บประวัติการเปลี่ยนสถานะหลุม (Producer → Workover → Shut-in) โดยไม่ทับข้อมูลย้อนหลัง',
      cols: [
        ['well_sk', 'STRING', 'PK (surrogate key per version)'],
        ['well_id', 'STRING', 'Natural wellbore code (e.g., NO 15/9-F-12)'],
        ['well_type', 'STRING', 'Producer / Water Injector'],
        ['well_status', 'STRING', 'Active / Workover / Shut-in / Plugged'],
        ['completion_zone', 'STRING', 'Hugin Formation (Upper / Flank)'],
        ['valid_from', 'DATE', 'SCD Type 2 effective start date'],
        ['valid_to', 'DATE', 'SCD Type 2 effective end (9999-12-31 current)'],
        ['is_current', 'BOOL', 'TRUE for active version']
      ]
    },
    dim_field: {
      badge: 'DIMENSION · CONFORMED',
      grainEn: 'Conformed asset hierarchy shared across Production, Reserves, and Finance data marts.',
      grainTh: 'ตารางข้อมูลแหล่งผลิตมาตรฐาน ใช้ร่วมกันข้ามฝ่าย Production, Reserves และ Finance',
      cols: [
        ['field_id', 'STRING', 'PK (VOLVE_NCS_15_9)'],
        ['field_name', 'STRING', 'Volve'],
        ['basin', 'STRING', 'North Sea (Norwegian Continental Shelf)'],
        ['water_depth_m', 'INT64', '80m'],
        ['operator_name', 'STRING', 'Equinor (Public Release)']
      ]
    },
    dim_date: {
      badge: 'DIMENSION · CALENDAR & TURNAROUND',
      grainEn: 'Supports YoY/QoQ comparisons and flags scheduled platform turnaround windows separately from unplanned downtime.',
      grainTh: 'รองรับการเทียบ YoY/QoQ และแยกช่วงหยุดซ่อมตามแผน (Turnaround) ออกจากเหตุขัดข้องนอกแผน',
      cols: [
        ['date_key', 'DATE', 'PK'],
        ['year_num', 'INT64', 'Calendar year (2008–2016)'],
        ['fiscal_quarter', 'STRING', 'FY Quarter label (e.g., 2014-Q2)'],
        ['is_turnaround_window', 'BOOL', 'Flags planned maintenance shutdowns']
      ]
    },
    mart_well_decline_curve: {
      badge: 'GOLD DATA MART · BI READY',
      grainEn: 'Recomputes true volume-weighted Water Cut %, GOR, and Uptime % so Power BI / Spotfire never average percentages.',
      grainTh: 'คำนวณ Water Cut %, GOR และ Uptime % แบบถ่วงน้ำหนักปริมาณจริง ป้องกัน BI เอาเปอร์เซ็นต์มาหาค่าเฉลี่ยผิด',
      cols: [
        ['prod_month', 'DATE', 'Monthly reporting grain (partition key)'],
        ['well_id', 'STRING', 'Wellbore code'],
        ['total_oil_bbl', 'NUMERIC', 'SUM(oil_vol_bbl) monthly cumulative oil'],
        ['avg_oil_bopd', 'NUMERIC', 'SUM(oil_vol_bbl) / operating_days'],
        ['water_cut_pct', 'NUMERIC', 'SAFE_DIVIDE(SUM(water), SUM(oil + water)) * 100'],
        ['gor_scf_stb', 'NUMERIC', 'SAFE_DIVIDE(SUM(gas)*1000, SUM(oil))'],
        ['total_on_stream_hrs', 'NUMERIC', 'SUM(on_stream_hrs) for weighted uptime'],
        ['calendar_hrs', 'NUMERIC', 'COUNT(*) * 24.0 calendar denominator'],
        ['uptime_pct', 'NUMERIC', 'SAFE_DIVIDE(total_on_stream_hrs, calendar_hrs) * 100'],
        ['deferred_oil_bbl', 'NUMERIC', 'Estimated lost bbl during unplanned downtime']
      ]
    }
  };

  var CODE_SNIPPETS = {
    ddl: `-- BigQuery Enterprise Fact Table (Partitioned + Clustered for low-cost E&P scans)
CREATE TABLE IF NOT EXISTS \`ep_warehouse.fact_daily_well_production\` (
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
);`,
    mart: `-- Dataform / dbt Gold Data Mart: Volume-Weighted E&P KPIs (Single Source of Truth)
-- Prevents classic BI error of averaging daily percentages across wells or months.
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
FROM \`ep_warehouse.fact_daily_well_production\` f
JOIN \`ep_warehouse.dim_well\` w
  ON f.well_sk = w.well_sk
JOIN \`ep_warehouse.dim_date\` d
  ON f.prod_date = d.date_key
WHERE f.prod_date BETWEEN DATE '2008-02-01' AND DATE '2016-09-30'
  AND w.well_type = 'Producer'
GROUP BY 1, 2, 3;`,
    dq: `-- Automated Dataform / dbt Data Quality Assertions (runs before BI refresh)
-- Respects require_partition_filter = TRUE and fails pipeline if reservoir bounds break.
SELECT
  prod_date,
  well_id,
  CASE
    WHEN on_stream_hrs < 0 OR on_stream_hrs > 24 THEN 'INVALID_ON_STREAM_HOURS'
    WHEN oil_vol_bbl < 0 OR water_vol_bbl < 0    THEN 'NEGATIVE_PRODUCTION_VOLUME'
    WHEN on_stream_hrs = 0 AND oil_vol_bbl > 10  THEN 'VOLUME_REPORTED_WHILE_SHUT_IN'
    WHEN well_sk IS NULL                         THEN 'ORPHAN_WELL_FOREIGN_KEY'
  END AS dq_violation
FROM \`ep_warehouse.fact_daily_well_production\`
WHERE prod_date BETWEEN DATE '2008-02-01' AND DATE '2016-09-30'
  AND (
    on_stream_hrs < 0 OR on_stream_hrs > 24
    OR oil_vol_bbl < 0 OR water_vol_bbl < 0
    OR (on_stream_hrs = 0 AND oil_vol_bbl > 10)
    OR well_sk IS NULL
  );`,
    dax: `-- Power BI Thin Semantic Layer (Zero duplicated cleansing logic inside PBIX)
Water Cut % :=
VAR TotalOil   = SUM(fact_daily_well_production[oil_vol_bbl])
VAR TotalWater = SUM(fact_daily_well_production[water_vol_bbl])
RETURN
    DIVIDE(TotalWater, TotalOil + TotalWater, 0)

Well Uptime % :=
VAR OnStreamHrs = SUM(fact_daily_well_production[on_stream_hrs])
VAR CalendarHrs = COUNTROWS(fact_daily_well_production) * 24
RETURN
    DIVIDE(OnStreamHrs, CalendarHrs, 0)

GOR (SCF/STB) :=
DIVIDE(
    SUM(fact_daily_well_production[gas_vol_mscf]) * 1000,
    SUM(fact_daily_well_production[oil_vol_bbl]),
    0
)`
  };

  var ECHO_QA = [
    {
      qEn: 'Which well drove the most oil, and when did water cut surge?',
      qTh: 'หลุมไหนผลิตน้ำมันได้มากที่สุด และ Water Cut พุ่งช่วงปีไหน?',
      ansEn: '<b>NO 15/9-F-12</b> produced <b>27.6 MMSTB</b> (43.7% of total field recovery), followed by <b>F-14</b> at <b>24.8 MMSTB</b>. Water breakthrough accelerated sharply in 2010–2012 (jumping from 16% to 66%), which triggered infill drilling of <b>F-11</b> in 2013 to tap bypassed attic oil.',
      ansTh: '<b>NO 15/9-F-12</b> ผลิตน้ำมันสะสมสูงสุดที่ <b>27.6 MMSTB</b> (43.7% ของทั้งแหล่ง) รองลงมาคือ <b>F-14</b> (<b>24.8 MMSTB</b>) โดยน้ำปนพุ่งแรงช่วงปี 2010–2012 (จาก 16% → 66%) จึงต้องเจาะหลุมเสริม <b>F-11</b> ในปี 2013 เพื่อดึงน้ำมันโซนบนที่ยังเหลืออยู่',
      sql: 'SELECT well_id, ROUND(SUM(total_oil_bbl)/1e6, 2) AS cum_mmstb, MAX(water_cut_pct) AS peak_wcut\nFROM ep_warehouse.mart_well_decline_curve\nWHERE prod_month BETWEEN \'2008-02-01\' AND \'2016-09-01\'\nGROUP BY well_id ORDER BY cum_mmstb DESC;'
    },
    {
      qEn: 'Flag wells with uptime below 90% and operational action.',
      qTh: 'หาหลุมที่ Uptime ต่ำกว่า 90% พร้อมข้อเสนอแนะเชิงปฏิบัติ',
      ansEn: 'Two wells averaged below the 90% target: <b>F-15 D (87.9%)</b> and <b>F-1 C (89.4%)</b>. Separating planned turnaround windows (via <code>dim_date.is_turnaround_window</code>) isolates ~1,060 unplanned downtime hours on F-15 D — recommending priority ESP/choke monitoring alerts.',
      ansTh: 'พบ 2 หลุมที่ Uptime ต่ำกว่าเป้า 90% คือ <b>F-15 D (87.9%)</b> และ <b>F-1 C (89.4%)</b> เมื่อตัดช่วงหยุดซ่อมตามแผนด้วย <code>dim_date.is_turnaround_window</code> จะเห็นชั่วโมงหยุดนอกแผนราว 1,060 ชม. บน F-15 D แนะนำตั้งแจ้งเตือนความดัน/ESP ล่วงหน้า',
      sql: '-- Hour-weighted uptime & unplanned deferred bbl from Gold Mart (partition-filtered)\nSELECT well_id,\n       ROUND(100.0 * SAFE_DIVIDE(SUM(total_on_stream_hrs), SUM(calendar_hrs)), 1) AS weighted_uptime_pct,\n       SUM(deferred_oil_bbl) AS deferred_bbl\nFROM ep_warehouse.mart_well_decline_curve\nWHERE prod_month BETWEEN \'2008-02-01\' AND \'2016-09-01\'\nGROUP BY well_id\nHAVING SAFE_DIVIDE(SUM(total_on_stream_hrs), SUM(calendar_hrs)) < 0.90;'
    },
    {
      qEn: 'Why use SCD Type 2 on dim_well instead of overwriting status?',
      qTh: 'ทำไมต้องทำ SCD Type 2 บน dim_well แทนการเขียนทับสถานะเดิม?',
      ansEn: 'Because <b>F-1 C</b> was an active producer in 2014–2015 and shut-in in April 2016. Overwriting <code>well_status</code> breaks historical active-well counts and distorts uptime denominators. SCD Type 2 preserves point-in-time accuracy for audit and reserves reconciliation.',
      ansTh: 'เพราะหลุม <b>F-1 C</b> เคยผลิตอยู่ในปี 2014–2015 ก่อนถูกปิด (Shut-in) ใน เม.ย. 2016 ถ้าเขียนทับสถานะเดิม ตัวเลขจำนวนหลุมที่เปิดใช้งานย้อนหลังและตัวหาร Uptime จะเพี้ยนทันที SCD Type 2 จึงรักษาความถูกต้องย้อนหลังได้ครบสำหรับงาน Audit',
      sql: 'SELECT well_id, well_status, valid_from, valid_to\nFROM ep_warehouse.dim_well\nWHERE well_id = \'NO 15/9-F-1 C\' ORDER BY valid_from;'
    },
    {
      qEn: 'How does this BigQuery mart serve both Power BI and TIBCO Spotfire?',
      qTh: 'BigQuery Data Mart ชุดนี้รองรับทั้ง Power BI และ TIBCO Spotfire ยังไง?',
      ansEn: 'By centralizing all heavy joins, volume-weighted Water Cut %, GOR, and data quality assertions inside <b>BigQuery Gold Marts</b> (via Dataform/dbt), any visualization layer — Power BI (DirectQuery/Import) or TIBCO Spotfire (Information Links) — renders identical KPIs with zero duplicated report logic.',
      ansTh: 'เมื่อย้ายการ join และสูตรถ่วงน้ำหนัก (Water Cut %, GOR, Uptime %) พร้อม Data Quality Tests มาไว้ใน <b>BigQuery Gold Marts</b> ชั้นเดียว ไม่ว่าทีมจะต่อ <b>Power BI</b> หรือ <b>TIBCO Spotfire</b> ตัวเลข KPI จะตรงกัน 100% โดยไม่ต้องเขียนสูตรซ้ำในไฟล์รายงาน',
      sql: '-- Single Gold Mart Contract consumed identically by Power BI & Spotfire:\nSELECT * FROM ep_warehouse.mart_well_decline_curve WHERE prod_month >= \'2012-01-01\';'
    }
  ];

  var state = { well: 'ALL', phase: 'all', focusIdx: 2, table: 'fact_daily_well_production', code: 'ddl', qa: 0 };

  function phaseRange() {
    if (state.phase === 'ramp') return [0, 3];
    if (state.phase === 'decline') return [4, 8];
    return [0, 8];
  }

  function seriesFor(wellKey) {
    var r = phaseRange(), out = [];
    for (var i = r[0]; i <= r[1]; i++) {
      if (wellKey !== 'ALL') {
        var w = WELLS[wellKey];
        out.push({ year: YEARS[i], oil: w.oil[i], gas: w.gas[i], wcut: w.wcut[i], uptime: w.uptime[i] });
      } else {
        var oil = 0, gas = 0, wNum = 0, wDen = 0, upSum = 0, upCnt = 0;
        Object.keys(WELLS).forEach(function (k) {
          var wk = WELLS[k];
          oil += wk.oil[i]; gas += wk.gas[i];
          if (wk.oil[i] > 0) {
            var water = wk.oil[i] * (wk.wcut[i] / Math.max(1, 100 - wk.wcut[i]));
            wNum += water; wDen += wk.oil[i] + water;
            upSum += wk.uptime[i]; upCnt++;
          }
        });
        out.push({
          year: YEARS[i], oil: Math.round(oil), gas: Number(gas.toFixed(1)),
          wcut: wDen ? Math.round((wNum / wDen) * 100) : 0,
          uptime: upCnt ? Number((upSum / upCnt).toFixed(1)) : 0
        });
      }
    }
    return out;
  }

  function renderWellButtons() {
    var wrap = document.getElementById('volve-well-btns');
    if (!wrap) return;
    var keys = ['ALL'].concat(Object.keys(WELLS));
    wrap.innerHTML = keys.map(function (k) {
      var lbl = k === 'ALL' ? t('All Field (5 Wells)', 'ทั้งแหล่ง (5 หลุม)') : k;
      return '<button type="button" class="volve-well-btn" data-well="' + k + '" aria-pressed="' + (state.well === k) + '">' + lbl + '</button>';
    }).join('');
  }

  function renderKPIs(rows) {
    var box = document.getElementById('volve-kpis');
    if (!box) return;
    var activeRows = rows.filter(function (d) { return d.oil > 0; });
    var peakOil = Math.max.apply(null, rows.map(function (d) { return d.oil; }));
    var avgOil = activeRows.length ? Math.round(activeRows.reduce(function (s, d) { return s + d.oil; }, 0) / activeRows.length) : 0;
    var avgGas = activeRows.length ? (activeRows.reduce(function (s, d) { return s + d.gas; }, 0) / activeRows.length).toFixed(1) : '0.0';
    var latest = activeRows[activeRows.length - 1] || rows[rows.length - 1];
    var avgUp = activeRows.length ? (activeRows.reduce(function (s, d) { return s + d.uptime; }, 0) / activeRows.length).toFixed(1) : '0.0';
    var gor = avgOil ? Math.round((Number(avgGas) * 1e6) / avgOil) : 0;
    var cumMmstb = (state.phase === 'all')
      ? (state.well === 'ALL' ? '63.1' : WELLS[state.well].cumMmstb.toFixed(1))
      : (rows.reduce(function (s, d) { return s + d.oil * 365 * (d.uptime / 100); }, 0) / 1e6).toFixed(1);
    var wcColor = latest.wcut >= 70 ? 'var(--ux-bad)' : (latest.wcut >= 45 ? 'var(--ux-warn)' : 'var(--ux-good)');

    var cards = [
      { lbl: t('Avg Oil Rate', 'อัตราผลิตน้ำมันเฉลี่ย'), val: avgOil.toLocaleString(), unit: 'BOPD', delta: t('Peak: ', 'สูงสุด: ') + peakOil.toLocaleString() },
      { lbl: t('Avg Gas Rate', 'อัตราผลิตก๊าซเฉลี่ย'), val: avgGas, unit: 'MMSCFD', delta: t('Associated gas', 'ก๊าซธรรมชาติร่วม') },
      { lbl: t('Latest Water Cut', 'สัดส่วนน้ำปนล่าสุด'), val: '<span style="color:' + wcColor + '">' + latest.wcut + '%</span>', unit: t('Year ', 'ปี ') + latest.year, delta: latest.wcut >= 70 ? t('High water breakthrough', 'น้ำปนสูงมาก') : t('Within operating band', 'อยู่ในเกณฑ์ปกติ') },
      { lbl: 'GOR', val: gor.toLocaleString(), unit: 'SCF/STB', delta: t('Gas-Oil Ratio', 'อัตราส่วนก๊าซต่อน้ำมัน') },
      { lbl: t('Avg Well Uptime', 'Uptime เฉลี่ย'), val: avgUp + '%', unit: t('Target ≥ 90%', 'เป้า ≥ 90%'), delta: Number(avgUp) >= 90 ? t('On target', 'ผ่านเป้าหมาย') : t('Below SLA · check downtime', 'ต่ำกว่าเป้า · ตรวจ downtime') },
      { lbl: t('Period Recovery', 'ปริมาณผลิตช่วงนี้'), val: cumMmstb, unit: 'MMSTB', delta: state.well === 'ALL' ? t('5 producer wells', 'รวม 5 หลุมผลิต') : WELLS[state.well].name }
    ];
    box.innerHTML = cards.map(function (c) {
      return '<div class="volve-kpi"><span class="k-lbl">' + c.lbl + '</span><span class="k-val">' + c.val + '</span><span class="k-unit">' + c.unit + '</span><span class="k-delta">' + c.delta + '</span></div>';
    }).join('');
  }

  function renderChart(rows) {
    var wrap = document.getElementById('volve-chart');
    var tip = document.getElementById('volve-tip');
    if (!wrap || !rows.length) return;
    if (state.focusIdx >= rows.length) state.focusIdx = rows.length - 1;

    var W = 640, H = 250, padL = 52, padR = 44, padT = 22, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var maxOil = Math.max(5000, Math.max.apply(null, rows.map(function (d) { return d.oil; })) * 1.15);

    function xPos(i) { return rows.length === 1 ? padL + plotW / 2 : padL + (i / (rows.length - 1)) * plotW; }
    function yOil(v) { return padT + plotH - (v / maxOil) * plotH; }
    function yWc(v) { return padT + plotH - (v / 100) * plotH; }

    var oilPts = rows.map(function (d, i) { return xPos(i).toFixed(1) + ',' + yOil(d.oil).toFixed(1); }).join(' ');
    var areaD = 'M' + xPos(0).toFixed(1) + ',' + (padT + plotH) + ' ' +
      rows.map(function (d, i) { return 'L' + xPos(i).toFixed(1) + ',' + yOil(d.oil).toFixed(1); }).join(' ') +
      ' L' + xPos(rows.length - 1).toFixed(1) + ',' + (padT + plotH) + ' Z';
    var wcPts = rows.map(function (d, i) { return xPos(i).toFixed(1) + ',' + yWc(d.wcut).toFixed(1); }).join(' ');

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var y = padT + plotH * (1 - f);
      var lblL = Math.round(maxOil * f / 1000) + 'k';
      var lblR = Math.round(f * 100) + '%';
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" opacity="0.1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 3) + '" text-anchor="end" fill="currentColor" opacity="0.6" font-size="10">' + lblL + '</text>' +
        '<text x="' + (W - padR + 8) + '" y="' + (y + 3) + '" text-anchor="start" fill="var(--ux-blue)" opacity="0.85" font-size="10">' + lblR + '</text>';
    }).join('');

    var nodes = rows.map(function (d, i) {
      var x = xPos(i), yo = yOil(d.oil), yw = yWc(d.wcut);
      var act = i === state.focusIdx;
      return '<g class="v-pt" data-idx="' + i + '" style="cursor:pointer">' +
        (act ? '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (padT + plotH) + '" stroke="var(--ux-chart-primary)" stroke-dasharray="3 3" opacity="0.55"/>' : '') +
        '<circle cx="' + x + '" cy="' + yo + '" r="' + (act ? 6 : 4) + '" fill="var(--ux-chart-primary)" stroke="var(--ux-surface-1)" stroke-width="2"/>' +
        '<circle cx="' + x + '" cy="' + yw + '" r="' + (act ? 5.5 : 3.8) + '" fill="var(--ux-chart-secondary)" stroke="var(--ux-surface-1)" stroke-width="1.8"/>' +
        '<rect x="' + (x - 22) + '" y="' + padT + '" width="44" height="' + plotH + '" fill="transparent"/>' +
        '<text x="' + x + '" y="' + (H - 10) + '" text-anchor="middle" fill="currentColor" opacity="' + (act ? '1' : '0.68') + '" font-weight="' + (act ? '700' : '400') + '" font-size="11">' + d.year + '</text>' +
        '</g>';
    }).join('');

    wrap.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Oil rate and Water Cut chart">' +
        '<defs><linearGradient id="volveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--ux-chart-primary)" stop-opacity="0.22"/><stop offset="100%" stop-color="var(--ux-chart-primary)" stop-opacity="0.01"/></linearGradient></defs>' +
        grid +
        '<path d="' + areaD + '" fill="url(#volveFill)"/>' +
        '<polyline points="' + oilPts + '" fill="none" stroke="var(--ux-chart-primary)" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<polyline points="' + wcPts + '" fill="none" stroke="var(--ux-chart-secondary)" stroke-width="2.1" stroke-dasharray="5 3" stroke-linejoin="round"/>' +
        nodes +
      '</svg>';

    var cur = rows[state.focusIdx];
    var note = state.well === 'ALL'
      ? t('Field-wide volume-weighted aggregate across active Volve producer wells.', 'ยอดรวมถ่วงน้ำหนักจริงของหลุมผลิตที่เดินเครื่องทั้งหมดในแหล่ง Volve')
      : t(WELLS[state.well].noteEn, WELLS[state.well].noteTh);
    tip.innerHTML =
      '<span><b>' + cur.year + '</b> · Oil: <b>' + cur.oil.toLocaleString() + ' BOPD</b> · Gas: <b>' + cur.gas + ' MMSCFD</b> · Water Cut: <b>' + cur.wcut + '%</b> · Uptime: <b>' + cur.uptime + '%</b></span>' +
      '<span class="muted">' + note + '</span>';

    wrap.querySelectorAll('.v-pt').forEach(function (g) {
      g.addEventListener('click', function () {
        state.focusIdx = Number(g.getAttribute('data-idx'));
        renderChart(rows);
      });
    });
  }

  function renderBars() {
    var box = document.getElementById('volve-bars');
    if (!box) return;
    var maxCum = 28;
    box.innerHTML = Object.keys(WELLS).map(function (k) {
      var w = WELLS[k];
      var pct = Math.round((w.cumMmstb / maxCum) * 100);
      var upColor = w.avgUptime >= 90 ? 'var(--ux-good)' : 'var(--ux-bad)';
      var active = state.well === k;
      return '<button type="button" class="volve-bar-row" data-bar-well="' + k + '" style="text-align:left;background:' + (active ? 'var(--ux-accent-dim)' : 'transparent') + ';border:1px solid ' + (active ? 'var(--ux-accent)' : 'var(--ux-border)') + ';border-radius:12px;padding:10px 12px;cursor:pointer">' +
        '<div class="volve-bar-top"><b>' + w.name + '</b><span><b>' + w.cumMmstb + ' MMSTB</b> · <span style="color:' + upColor + '">' + w.avgUptime + '% uptime</span></span></div>' +
        '<div class="volve-bar-track"><div class="volve-bar-fill" style="width:' + pct + '%;background:var(--ux-chart-primary)"></div></div>' +
        '<small class="muted">' + w.role + ' · ' + w.status + '</small>' +
      '</button>';
    }).join('');
    box.querySelectorAll('[data-bar-well]').forEach(function (b) {
      b.addEventListener('click', function () {
        var wk = b.getAttribute('data-bar-well');
        state.well = (state.well === wk) ? 'ALL' : wk;
        renderAll();
      });
    });
  }

  function renderERD() {
    var box = document.getElementById('erd-inspector');
    if (!box) return;
    var s = SCHEMA[state.table] || SCHEMA.fact_daily_well_production;
    document.querySelectorAll('.erd-node').forEach(function (n) {
      n.classList.toggle('active', n.getAttribute('data-table') === state.table);
    });
    box.innerHTML =
      '<div><span class="ux-badge gold" style="font-size:.7rem">' + s.badge + '</span>' +
      '<h3 style="margin-top:8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:1.1rem">' + state.table + '</h3>' +
      '<p class="small muted" style="margin-top:4px">' + t(s.grainEn, s.grainTh) + '</p></div>' +
      '<div class="erd-table-wrap"><table class="erd-table"><thead><tr><th>Column</th><th>Type</th><th>Role / Governance</th></tr></thead><tbody>' +
      s.cols.map(function (c) { return '<tr><td><code>' + c[0] + '</code></td><td>' + c[1] + '</td><td class="muted">' + c[2] + '</td></tr>'; }).join('') +
      '</tbody></table></div>';
  }

  function renderCode() {
    var el = document.getElementById('volve-code-content');
    if (!el) return;
    el.textContent = CODE_SNIPPETS[state.code] || CODE_SNIPPETS.ddl;
    document.querySelectorAll('.ux-code-tab').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-code') === state.code ? 'true' : 'false');
    });
  }

  function renderEcho() {
    var qs = document.getElementById('volve-echo-qs');
    var ans = document.getElementById('volve-echo-ans');
    if (!qs || !ans) return;
    qs.innerHTML = ECHO_QA.map(function (item, idx) {
      return '<button type="button" class="volve-echo-q" data-qa="' + idx + '" aria-pressed="' + (state.qa === idx) + '">' + t(item.qEn, item.qTh) + '</button>';
    }).join('');
    var cur = ECHO_QA[state.qa];
    ans.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px"><span class="who ai">Echo · Volve Mart</span><span class="small muted">' + t('Cited from Gold Mart SQL', 'อ้างอิงจาก SQL บน Gold Mart') + '</span></div>' +
      '<p style="margin:0">' + t(cur.ansEn, cur.ansTh) + '</p>' +
      '<pre style="margin:0;padding:12px;border-radius:10px;background:var(--void);color:var(--code-ink);overflow-x:auto;font-size:.8rem"><code>' + cur.sql + '</code></pre>';
  }

  function renderSimulator() {
    var upIn = document.getElementById('v7-sim-up');
    var oilIn = document.getElementById('v7-sim-oil');
    var out = document.getElementById('v7-sim-out');
    if (!upIn || !oilIn || !out) return;
    var targetUp = Number(upIn.value);
    var brent = Number(oilIn.value);
    var upLbl = document.getElementById('v7-sim-up-lbl');
    var oilLbl = document.getElementById('v7-sim-oil-lbl');
    if (upLbl) upLbl.textContent = targetUp.toFixed(1) + '%';
    if (oilLbl) oilLbl.textContent = '$' + brent + ' / bbl';

    // Honest Petroleum Engineering Sensitivity:
    // Compute annualized deferred production avoided (BOPD & kBBL/yr) based on active-year average rates
    var deferredBopd = 0, affected = 0;
    Object.keys(WELLS).forEach(function (k) {
      var w = WELLS[k];
      if (targetUp > w.avgUptime) {
        var active = w.oil.filter(function (v) { return v > 0; });
        var avgRate = active.length ? active.reduce(function (s, v) { return s + v; }, 0) / active.length : 0;
        var extraFraction = (targetUp - w.avgUptime) / w.avgUptime;
        deferredBopd += avgRate * extraFraction;
        affected++;
      }
    });
    var annualKbbl = (deferredBopd * 365) / 1000;
    var cashflowM = (annualKbbl * 1000 * brent) / 1e6;
    out.innerHTML =
      '<div class="v7-sim-kpi"><b>+' + Math.round(deferredBopd).toLocaleString() + '</b><small>' + t('Deferred BOPD avoided', 'BOPD ที่ลดการล่าช้าได้') + '</small></div>' +
      '<div class="v7-sim-kpi"><b>$' + cashflowM.toFixed(1) + 'M/yr</b><small>' + t('Est. gross revenue accelerated/yr @ $' + brent, 'ประมาณการรายได้รวมที่เร่งได้/ปี @ $' + brent) + '</small></div>' +
      '<div class="v7-sim-kpi"><b>' + affected + ' / 5</b><small>' + t('Wells below target SLA', 'หลุมที่ต่ำกว่าเป้า SLA') + '</small></div>';
  }

  function renderComparator() {
    var selA = document.getElementById('v7-cmp-a');
    var selB = document.getElementById('v7-cmp-b');
    var tbl = document.getElementById('v7-cmp-table');
    if (!selA || !selB || !tbl) return;
    var keys = Object.keys(WELLS);
    if (!selA.options.length) {
      keys.forEach(function (k) {
        selA.add(new Option(WELLS[k].name, k));
        selB.add(new Option(WELLS[k].name, k));
      });
      selA.value = 'F-12';
      selB.value = 'F-15 D';
    }
    var a = WELLS[selA.value], b = WELLS[selB.value];
    var peakA = Math.max.apply(null, a.oil), peakB = Math.max.apply(null, b.oil);
    var maxWcA = Math.max.apply(null, a.wcut), maxWcB = Math.max.apply(null, b.wcut);
    tbl.innerHTML =
      '<thead><tr><th>' + t('Metric', 'ตัวชี้วัด') + '</th><th>' + selA.value + '</th><th>' + selB.value + '</th></tr></thead><tbody>' +
      '<tr><td>' + t('Cumulative Oil', 'น้ำมันสะสม') + '</td><td class="' + (a.cumMmstb >= b.cumMmstb ? 'v7-cmp-win' : '') + '">' + a.cumMmstb + ' MMSTB</td><td class="' + (b.cumMmstb > a.cumMmstb ? 'v7-cmp-win' : '') + '">' + b.cumMmstb + ' MMSTB</td></tr>' +
      '<tr><td>' + t('Peak Oil Rate', 'อัตราผลิตสูงสุด') + '</td><td class="' + (peakA >= peakB ? 'v7-cmp-win' : '') + '">' + peakA.toLocaleString() + ' BOPD</td><td class="' + (peakB > peakA ? 'v7-cmp-win' : '') + '">' + peakB.toLocaleString() + ' BOPD</td></tr>' +
      '<tr><td>' + t('Avg Well Uptime', 'Uptime เฉลี่ย') + '</td><td class="' + (a.avgUptime >= b.avgUptime ? 'v7-cmp-win' : '') + '">' + a.avgUptime + '%</td><td class="' + (b.avgUptime > a.avgUptime ? 'v7-cmp-win' : '') + '">' + b.avgUptime + '%</td></tr>' +
      '<tr><td>' + t('Peak Water Cut', 'Water Cut สูงสุด') + '</td><td class="' + (maxWcA <= maxWcB ? 'v7-cmp-win' : '') + '">' + maxWcA + '%</td><td class="' + (maxWcB < maxWcA ? 'v7-cmp-win' : '') + '">' + maxWcB + '%</td></tr>' +
      '<tr><td>' + t('Role / Status', 'บทบาท / สถานะ') + '</td><td class="muted">' + a.role + '</td><td class="muted">' + b.role + '</td></tr>' +
      '</tbody>';
  }

  function exportCsv() {
    var rows = seriesFor(state.well);
    var header = 'well,year,oil_bopd,gas_mmscfd,water_cut_pct,uptime_pct';
    var lines = rows.map(function (r) { return [state.well, r.year, r.oil, r.gas, r.wcut, r.uptime].join(','); });
    var blob = new Blob([[header].concat(lines).join('\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'volve_telemetry_' + state.well.toLowerCase().replace(/\s+/g, '_') + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    if (window.NB && window.NB.toast) window.NB.toast(t('Exported CSV: ' + a.download, 'ดาวน์โหลดไฟล์ CSV แล้ว: ' + a.download));
  }

  function renderAll() {
    renderWellButtons();
    var rows = seriesFor(state.well);
    renderKPIs(rows);
    renderChart(rows);
    renderBars();
    renderSimulator();
    renderComparator();
    renderERD();
    renderCode();
    renderEcho();
  }

  function boot() {
    if (!document.getElementById('volve-kpis')) return;
    document.getElementById('volve-well-btns').addEventListener('click', function (e) {
      var b = e.target.closest('[data-well]');
      if (!b) return;
      state.well = b.getAttribute('data-well');
      state.focusIdx = 2;
      renderAll();
    });
    var ph = document.getElementById('volve-phase');
    if (ph) ph.addEventListener('change', function () { state.phase = ph.value; state.focusIdx = 0; renderAll(); });
    var expBtn = document.getElementById('volve-export-csv');
    if (expBtn) expBtn.addEventListener('click', exportCsv);
    var upIn = document.getElementById('v7-sim-up'), oilIn = document.getElementById('v7-sim-oil');
    if (upIn) upIn.addEventListener('input', renderSimulator);
    if (oilIn) oilIn.addEventListener('input', renderSimulator);
    var cmpA = document.getElementById('v7-cmp-a'), cmpB = document.getElementById('v7-cmp-b');
    if (cmpA) cmpA.addEventListener('change', renderComparator);
    if (cmpB) cmpB.addEventListener('change', renderComparator);

    document.querySelectorAll('.erd-node').forEach(function (n) {
      n.addEventListener('click', function () { state.table = n.getAttribute('data-table'); renderERD(); });
    });
    document.getElementById('volve-code-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('.ux-code-tab');
      if (!b) return;
      state.code = b.getAttribute('data-code');
      renderCode();
    });
    var copyBtn = document.getElementById('volve-copy-code');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (window.UX100) window.UX100.copyText(CODE_SNIPPETS[state.code] || '', 'SQL snippet copied', 'คัดลอกโค้ด SQL แล้ว');
      });
    }
    document.getElementById('volve-echo-qs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qa]');
      if (!b) return;
      state.qa = Number(b.getAttribute('data-qa'));
      renderEcho();
    });
    document.addEventListener('nb:lang', renderAll);
    renderAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
