/* =====================================================================
   Sarach Sriklab Portfolio — v8.0 Focused Interactive Modules (v7.js)
   - Standalone SME Before/After + Annual ROI Calculator (used in SME mode & services.html)
   - Standalone Hotel/E-Commerce SQL Bug Sandbox (used in Learner mode & playground.html)
   - Executive Case-Study Quick-View Sheet Modal
   - Story Canvas Guard & Scroll Reveal
   ===================================================================== */
(function () {
  'use strict';

  function t(en, th) { return (window.NB && window.NB.lang() === 'th') ? th : en; }

  /* ---------- 1. Standalone SME Before/After + Annual ROI Module ---------- */
  function mountSmeRoi(container) {
    var st = { ba: 'after', hrs: 8, team: 4 };
    function render() {
      var annualHrs = st.hrs * st.team * 48;
      var savedThb = Math.round(annualHrs * 450);
      var isBefore = st.ba === 'before';
      container.innerHTML =
        '<div class="v7-sme-grid">' +
          '<div class="v7-ba-card">' +
            '<div><h3 style="margin-bottom:4px">' + t('Before vs. After: What changes for your business', 'ก่อน vs. หลังจัดระบบ: ธุรกิจของคุณได้อะไรเปลี่ยนไป') + '</h3>' +
            '<p class="small muted">' + t('Compare weekly spreadsheet chaos against one trusted executive view.', 'กดสลับเทียบงานไฟล์ Excel แบบเดิมกับระบบตัวเลขเดียวที่ดูง่ายทุกเช้า') + '</p></div>' +
            '<div class="v7-ba-switch">' +
              '<button type="button" class="v7-ba-btn is-before" data-ba="before" aria-pressed="' + isBefore + '">' + t('Before: Spreadsheet Chaos', 'ก่อนทำ: ไฟล์กระจัดกระจาย') + '</button>' +
              '<button type="button" class="v7-ba-btn is-after" data-ba="after" aria-pressed="' + (!isBefore) + '">' + t('After: Clear Daily Numbers', 'หลังทำ: ตัวเลขตรงกันทุกแผนก') + '</button>' +
            '</div>' +
            '<div class="v7-ba-stage">' +
              (isBefore ? (
                '<div class="v7-ba-row"><span><b>' + t('Sales vs. Accounting Mismatch', 'ยอดขายกับบัญชีไม่ตรงกัน') + '</b><br><small class="muted">' + t('Two different totals every Monday morning meeting', 'ทุกเช้าวันจันทร์ต้องมานั่งเถียงว่าตัวเลขของใครถูก') + '</small></span><span class="ux-badge" style="background:var(--ux-bad-dim);color:var(--ux-bad)">' + t('Conflict', 'ไม่ตรงกัน') + '</span></div>' +
                '<div class="v7-ba-row"><span><b>' + t('Manual Copy-Paste', 'เสียเวลารวมไฟล์มือ') + '</b><br><small class="muted">' + t('8+ hrs/week merging exports & fixing broken formulas', 'เสียเวลา 8+ ชม./สัปดาห์ นั่งรวมไฟล์และแก้สูตร Excel พัง') + '</small></span><span class="ux-badge" style="background:var(--ux-bad-dim);color:var(--ux-bad)">' + t('Slow', 'ช้า') + '</span></div>' +
                '<div class="v7-ba-row"><span><b>' + t('Waiting for Answers', 'ถามปุ๊บไม่ได้คำตอบ') + '</b><br><small class="muted">' + t('"Wait 3 days to see which branch is losing money"', '"ต้องรออีก 3 วันกว่าจะรู้ว่าสาขาไหนกำไรลดลง"') + '</small></span><span class="ux-badge" style="background:var(--ux-bad-dim);color:var(--ux-bad)">' + t('Delayed', 'ล่าช้า') + '</span></div>'
              ) : (
                '<div class="v7-ba-row"><span><b>' + t('One Trusted Set of Numbers', 'ตัวเลขชุดเดียวตรงกับบัญชี') + '</b><br><small class="muted">' + t('Sales, marketing, and finance see the exact same profit & revenue', 'ฝ่ายขาย การตลาด และบัญชีเปิดดูยอดขาย-กำไรได้ตรงกัน 100%') + '</small></span><span class="ux-badge good">' + t('Verified', 'ตรงกัน') + '</span></div>' +
                '<div class="v7-ba-row"><span><b>' + t('Morning Summary Brief (Echo)', 'สรุปตัวเลขสำคัญให้ทุกเช้า') + '</b><br><small class="muted">' + t('Plain-language daily recap highlighting what moved and why', 'สรุปภาษาคนธรรมดาทุกเช้าว่ายอดขึ้น-ลงเพราะสาขาหรือช่องทางไหน') + '</small></span><span class="ux-badge good">' + t('Automatic', 'อัตโนมัติ') + '</span></div>' +
                '<div class="v7-ba-row"><span><b>' + t('Ask Follow-Up Questions in 15s', 'ถามต่อได้คำตอบใน 15 วินาที') + '</b><br><small class="muted">' + t('Check branch profit, top products, or commission leaks anytime', 'เช็กกำไรรายสาขา สินค้าขายดี หรือค่าคอมรั่วไหลได้เองบนมือถือ') + '</small></span><span class="ux-badge gold">' + t('15 sec', '15 วิ') + '</span></div>'
              )) +
            '</div>' +
          '</div>' +
          '<div class="v7-roi-card">' +
            '<div><span class="ux-badge gold">' + t('Annual Time & Cost Calculator', 'คำนวณเวลาและต้นทุนที่ประหยัดได้ต่อปี') + '</span>' +
            '<h3 style="margin-top:8px">' + t('What manual reporting costs your team', 'ทีมของคุณเสียต้นทุนกับการทำรายงานมือปีละเท่าไหร่?') + '</h3></div>' +
            '<div style="display:grid;gap:12px">' +
              '<div class="v7-slider-grp"><div class="v7-slider-top"><span>' + t('People preparing/checking reports', 'จำนวนคนที่ต้องทำ/ตรวจรายงาน') + '</span><span>' + st.team + ' ' + t('people', 'คน') + '</span></div>' +
              '<input type="range" min="1" max="15" value="' + st.team + '" data-roi="team"></div>' +
              '<div class="v7-slider-grp"><div class="v7-slider-top"><span>' + t('Manual reporting hours / person / week', 'ชั่วโมงทำรายงานมือต่อคน / สัปดาห์') + '</span><span>' + st.hrs + ' ' + t('hrs/wk', 'ชม./สัปดาห์') + '</span></div>' +
              '<input type="range" min="2" max="20" value="' + st.hrs + '" data-roi="hrs"></div>' +
            '</div>' +
            '<div class="v7-roi-out">' +
              '<div><b>' + annualHrs.toLocaleString() + ' ' + t('hrs', 'ชม.') + '</b><small>' + t('Reclaimed per year', 'ชั่วโมงที่ได้คืนต่อปี') + '</small></div>' +
              '<div><b>฿' + savedThb.toLocaleString() + '</b><small>' + t('Est. time value (฿450/hr)', 'มูลค่าเวลาคร่าวๆ (฿450/ชม.)') + '</small></div>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px">' +
              '<a class="btn small" href="services.html#estimator">' + t('Estimate fixed price (15s) →', 'ประเมินราคาคงที่ (15 วิ) →') + '</a>' +
              '<a class="btn small ghost" href="tel:+66625469797">' + t('Call +66-62546-9797', 'โทรปรึกษา 062-546-9797') + '</a>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ba]');
      if (!b) return;
      st.ba = b.getAttribute('data-ba');
      render();
    });
    container.addEventListener('input', function (e) {
      var r = e.target.closest('[data-roi]');
      if (!r) return;
      st[r.getAttribute('data-roi')] = Number(r.value);
      render();
    });
    document.addEventListener('nb:lang', render);
    render();
  }

  /* ---------- 2. Standalone Hotel & E-Commerce SQL Bug-Fix Sandbox (Beginner-Friendly!) ---------- */
  var SQL_BUGS = [
    {
      id: 'fanout',
      labelEn: 'Trap 1: Fan-Out JOIN Double Count',
      labelTh: 'กับดัก 1: JOIN ผิดระดับ ทำรายได้คูณสอง',
      broken: `-- WRONG: Joining 1 booking to a 2-row payment table doubles room_revenue!\nSELECT b.channel, SUM(b.room_revenue) AS revenue\nFROM hotel_bookings b\nJOIN payments p ON p.booking_id = b.booking_id\nGROUP BY b.channel;`,
      fixed: `-- FIXED: Pre-aggregate payments to 1 row per booking_id before joining\nWITH pay_agg AS (\n  SELECT booking_id, SUM(amount) AS paid_amt FROM payments GROUP BY 1\n)\nSELECT b.channel, SUM(b.room_revenue) AS revenue, SUM(p.paid_amt) AS paid\nFROM hotel_bookings b\nLEFT JOIN pay_agg p ON p.booking_id = b.booking_id\nGROUP BY 1;`,
      wrongOutEn: 'Booking.com revenue inflates from ฿7.81M → ฿11.42M (+46% phantom revenue!)',
      wrongOutTh: 'ยอดขาย Booking.com บวมหลอกจาก ฿7.81M → ฿11.42M (รายได้เกินจริง +46%!)',
      rightOutEn: 'Booking.com revenue reconciles to ฿7.81M — matches the hotel night audit.',
      rightOutTh: 'ยอดขาย Booking.com ตรงเป๊ะที่ ฿7.81M — ตรงกับรายงานปิดรอบโรงแรมทุกบาท',
      whyEn: 'Joining a 1-to-many table multiplies fact rows silently. Always check table grain and aggregate child tables first.',
      whyTh: 'การ JOIN ตารางแบบ 1-to-Many ทำให้แถวรายได้ถูกคูณเบิ้ลเงียบๆ ต้องเช็ก Grain และ GROUP BY ตารางลูกก่อน JOIN เสมอ'
    },
    {
      id: 'avgpct',
      labelEn: 'Trap 2: Averaging Daily Percentages',
      labelTh: 'กับดัก 2: เอา % รายวันมาหา AVG ตรงๆ',
      broken: `-- WRONG: Averaging daily commission % treats a ฿1,000 day equal to a ฿100,000 peak day\nSELECT channel, AVG(commission_pct) AS avg_comm_pct\nFROM daily_channel_summary\nGROUP BY channel;`,
      fixed: `-- FIXED: Sum numerator and denominator first, then divide cleanly\nSELECT channel,\n       ROUND(100.0 * SUM(commission_amt) / NULLIF(SUM(room_revenue), 0), 2) AS true_comm_pct\nFROM daily_channel_summary\nGROUP BY channel;`,
      wrongOutEn: 'Shows 14.8% blended commission (skewed by low-season days).',
      wrongOutTh: 'ได้ค่าคอมเฉลี่ยเพี้ยนเป็น 14.8% เพราะวันยอดน้อยถูกถ่วงน้ำหนักเท่าวันไฮซีซั่น',
      rightOutEn: 'Shows true 10.7% weighted commission rate matching total P&L.',
      rightOutTh: 'ได้อัตราค่าคอมจริง 10.7% ตรงกับเงินที่จ่ายเว็บจองจริงในงบกำไรขาดทุน',
      whyEn: 'Never AVG pre-calculated percentages across unequal denominators. Always recompute SUM(A) / SUM(B).',
      whyTh: 'ห้ามเอาตัวเลขเปอร์เซ็นต์มาหาค่าเฉลี่ยตรงๆ ต้อง SUM ตัวเศษหารด้วย SUM ตัวส่วนใหม่เสมอ'
    },
    {
      id: 'notin',
      labelEn: 'Trap 3: Silent NULL Trap in NOT IN',
      labelTh: 'กับดัก 3: NULL ใน NOT IN ทำผลลัพธ์หายหมด',
      broken: `-- WRONG: If even ONE row in cancelled_orders has order_id IS NULL, returns 0 rows!\nSELECT order_id, net_sales\nFROM ecommerce_orders\nWHERE order_id NOT IN (SELECT order_id FROM cancelled_orders);`,
      fixed: `-- FIXED: Use NOT EXISTS — NULL-safe in PostgreSQL, BigQuery, and SQL Server\nSELECT o.order_id, o.net_sales\nFROM ecommerce_orders o\nWHERE NOT EXISTS (\n  SELECT 1 FROM cancelled_orders c WHERE c.order_id = o.order_id\n);`,
      wrongOutEn: 'Returns 0 rows silently — dashboard turns completely blank with no SQL error!',
      wrongOutTh: 'คืนค่า 0 แถวแบบเงียบๆ — แดชบอร์ดว่างเปล่าทั้งหน้าโดยไม่แจ้ง Error สักคำ!',
      rightOutEn: 'Safely returns all 12,480 completed e-commerce orders even when NULLs exist.',
      rightOutTh: 'ดึงออเดอร์สำเร็จครบทั้ง 12,480 รายการอย่างปลอดภัยแม้ตารางยกเลิกจะมีค่า NULL',
      whyEn: 'In SQL three-valued logic, x NOT IN (a, NULL) evaluates to UNKNOWN, dropping every row. Always prefer NOT EXISTS.',
      whyTh: 'ในตรรกะ SQL ถ้าชุดใน NOT IN มี NULL แม้แต่ตัวเดียว เงื่อนไขจะกลายเป็น UNKNOWN และตัดทิ้งทุกแถว ควรใช้ NOT EXISTS เสมอ'
    }
  ];

  function mountSqlSandbox(container) {
    var st = { bug: 'fanout', fixed: false };
    function render() {
      var b = SQL_BUGS.filter(function (x) { return x.id === st.bug; })[0] || SQL_BUGS[0];
      container.innerHTML =
        '<div class="v7-bug-pills">' +
          SQL_BUGS.map(function (x) {
            return '<button type="button" class="v7-bug-pill" data-bug="' + x.id + '" aria-pressed="' + (x.id === b.id) + '">' + t(x.labelEn, x.labelTh) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="v7-sql-grid">' +
          '<div style="display:grid;gap:10px">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">' +
              '<span class="ux-badge ' + (st.fixed ? 'good' : '') + '" style="' + (st.fixed ? '' : 'background:var(--ux-bad-dim);color:var(--ux-bad);border-color:var(--ux-bad-border)') + '">' + (st.fixed ? t('Fixed Production SQL', 'SQL ที่แก้ถูกต้องแล้ว') : t('Buggy Draft (Spot the trap!)', 'SQL ที่มีกับดัก (ลองจับผิด!)')) + '</span>' +
              '<button type="button" class="btn small" data-toggle-fix>' + (st.fixed ? t('Show Buggy SQL', 'ดูโค้ดที่ผิดอีกครั้ง') : t('Apply Production Fix ✓', 'กดดูวิธีแก้ที่ถูกต้อง ✓')) + '</button>' +
            '</div>' +
            '<pre class="v7-sql-code"><code>' + (st.fixed ? b.fixed : b.broken) + '</code></pre>' +
          '</div>' +
          '<div class="v7-sql-result">' +
            '<h3 style="font-size:.96rem">' + t('Query Result on Real Business Data', 'ผลลัพธ์ที่ได้จากข้อมูลธุรกิจจริง') + '</h3>' +
            '<div class="v7-ba-row" style="background:' + (st.fixed ? 'var(--ux-good-dim)' : 'var(--ux-bad-dim)') + ';border:1px solid ' + (st.fixed ? 'var(--ux-good-border)' : 'var(--ux-bad-border)') + '"><span>' + (st.fixed ? t(b.rightOutEn, b.rightOutTh) : t(b.wrongOutEn, b.wrongOutTh)) + '</span></div>' +
            '<p class="small" style="margin:0;color:var(--ink)"><b>' + t('Why it matters:', 'ทำไมเรื่องนี้สำคัญ:') + '</b> ' + t(b.whyEn, b.whyTh) + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px">' +
              '<a class="btn small" href="courses/course-sql-lesson.html">' + t('Start Free SQL Lesson 1 →', 'เริ่มเรียน SQL บทที่ 1 ฟรี →') + '</a>' +
              '<a class="btn small ghost" href="playground.html">' + t('More Interactive Games', 'เล่นเกมฝึกคิดต่อใน Playground') + '</a>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.addEventListener('click', function (e) {
      var bb = e.target.closest('[data-bug]');
      if (bb) { st.bug = bb.getAttribute('data-bug'); st.fixed = false; render(); return; }
      if (e.target.closest('[data-toggle-fix]')) { st.fixed = !st.fixed; render(); }
    });
    document.addEventListener('nb:lang', render);
    render();
  }

  /* ---------- 3. Case-Study Quick-View Sheet Modal ---------- */
  var CASES = {
    juzmatch: {
      badge: 'Day-Job Work · Juzmatch (Jul 2026 – Present)',
      titleEn: 'Single Source of Truth KPIs & Centralized dbt Data Marts',
      titleTh: 'KPI ชุดเดียวทั้งบริษัทและ Data Mart กลางบน dbt / Redshift',
      problemEn: 'Sales, Marketing, Finance, CRM, and Operations each maintained separate spreadsheets and report queries, causing conflicting KPI numbers in executive reviews.',
      problemTh: 'ทีม Sales, Marketing, Finance, CRM และ Operations ต่างคำนวณตัวเลขแยกกัน ทำให้ KPI ตัวเดียวกันออกมาไม่ตรงกันในห้องประชุม',
      arch: 'Pipedrive / Airtable / JMS → AWS S3 → Redshift → Shared dbt Star Schema + Automated DQ Tests → Power BI & Evidence',
      impactEn: 'Migrated fragmented Power BI reports onto a unified Star Schema model, established a company-wide KPI Data Dictionary, and trained business users on self-service reporting.',
      impactTh: 'ย้ายรายงาน Power BI ที่กระจัดกระจายเข้าโมเดล Star Schema กลาง จัดทำ KPI Data Dictionary และสอนทีมธุรกิจใช้งาน Self-Service ได้จริง',
      href: 'projects.html#juzmatch'
    },
    minor: {
      badge: 'Day-Job Work · Minor Hotels (Feb 2024 – Jun 2026)',
      titleEn: 'Google BigQuery Dataform ETL & One Minor 530+ Hotel View',
      titleTh: 'Dataform ETL บน Google BigQuery และแดชบอร์ดรวม 530+ โรงแรม',
      problemEn: 'Europe, Australia, and Thailand reported performance in siloed BI models with slow load times and inconsistent metric definitions during an AWS-to-GCP migration.',
      problemTh: 'ภูมิภาคยุโรป ออสเตรเลีย และไทย ต่างทำรายงานแยกกัน โหลดช้า และนิยามตัวชี้วัดต่างกันระหว่างการย้ายระบบจาก AWS ไป GCP',
      arch: 'AWS (S3/Athena) → GCP BigQuery + Dataform (Medallion Bronze/Silver/Gold + SCD Type 2) → Centralized Power BI Semantic Model',
      impactEn: 'Consolidated 530+ hotels into the One Minor dashboard (30% faster loads via SQL/DAX tuning), built the Performance Quadrant watchlist with STR benchmarking, and led Power BI Centralization.',
      impactTh: 'รวมโรงแรม 530+ แห่งเป็น One Minor (โหลดเร็วขึ้น 30%), สร้าง Performance Quadrant เทียบคู่แข่ง STR และนำโปรเจกต์ Power BI Centralization',
      href: 'projects.html#minor'
    },
    volve: {
      badge: 'Personal Enterprise Lab · Equinor Volve Field (North Sea)',
      titleEn: 'Upstream Oil & Gas Well Production Data Mart on BigQuery',
      titleTh: 'Data Mart วิเคราะห์หลุมผลิตน้ำมันและก๊าซต้นน้ำบน BigQuery',
      problemEn: 'Upstream E&P teams need accurate volume-weighted Water Cut %, GOR, well uptime, and historical shut-in tracking without duplicating logic across Power BI and TIBCO Spotfire.',
      problemTh: 'ทีมพลังงานต้นน้ำต้องการค่า Water Cut %, GOR, Uptime และประวัติปิดหลุมที่ถูกต้อง โดยไม่เขียนสูตรซ้ำกันระหว่าง Power BI และ TIBCO Spotfire',
      arch: 'Daily Well Telemetry → BigQuery Partitioned Fact + SCD2 dim_well → Dataform Gold Mart + 5 Physical DQ Rules → Power BI / Spotfire / Echo AI',
      impactEn: 'Modeled 63.1 MMSTB field lifecycle across 5 producer wells with live decline curves, deferred-production cash-flow simulator, clickable ERD, and cited Echo SQL Q&A.',
      impactTh: 'จำลองวงจรผลิต 63.1 MMSTB ครบ 5 หลุม พร้อมกราฟ Decline Curve, ตัวจำลองเร่งกระแสเงินสดจากการลด Downtime, แผนผัง ERD คลิกได้ และถาม Echo พร้อม SQL',
      href: 'volve-analytics.html'
    }
  };

  function initQuickView() {
    if (document.getElementById('v7-modal-backdrop')) return;
    var modal = document.createElement('div');
    modal.id = 'v7-modal-backdrop';
    modal.className = 'v7-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = '<div class="v7-modal" id="v7-modal-card"></div>';
    document.body.appendChild(modal);

    function open(key) {
      var c = CASES[key];
      if (!c) return;
      var card = document.getElementById('v7-modal-card');
      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">' +
          '<div><span class="ux-badge gold">' + c.badge + '</span><h2 style="font-size:1.35rem;margin-top:8px">' + t(c.titleEn, c.titleTh) + '</h2></div>' +
          '<button type="button" class="ux-close-btn" data-close-v7 aria-label="Close">✕</button>' +
        '</div>' +
        '<div style="display:grid;gap:12px">' +
          '<div><p class="small muted" style="font-weight:600;margin-bottom:4px">' + t('Business Problem', 'โจทย์ธุรกิจ') + '</p><p style="margin:0;font-size:.92rem">' + t(c.problemEn, c.problemTh) + '</p></div>' +
          '<div style="padding:12px 14px;border-radius:10px;background:var(--ux-surface-2);border:1px solid var(--ux-border)"><p class="small muted" style="font-weight:600;margin-bottom:4px">' + t('Data Architecture Flow', 'สถาปัตยกรรมข้อมูล') + '</p><code style="font-size:.82rem;color:var(--ux-accent-ink)">' + c.arch + '</code></div>' +
          '<div class="ux-ach-callout" style="margin-top:0"><b class="lbl">' + t('Verified Impact: ', 'ผลลัพธ์จริง: ') + '</b>' + t(c.impactEn, c.impactTh) + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end">' +
          '<button type="button" class="btn small ghost" data-close-v7>' + t('Close', 'ปิด') + '</button>' +
          '<a class="btn small" href="' + c.href + '">' + t('Open Full View →', 'เปิดดูแบบเต็ม →') + '</a>' +
        '</div>';
      modal.classList.add('open');
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-quick-case]');
      if (trigger) { e.preventDefault(); open(trigger.getAttribute('data-quick-case')); return; }
      if (e.target === modal || e.target.closest('[data-close-v7]')) modal.classList.remove('open');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') modal.classList.remove('open'); });
  }

  function initReveal() {
    var els = document.querySelectorAll('.v7-reveal');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initStoryFieldGuard() {
    var story = document.getElementById('story');
    if (!story || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      document.body.classList.toggle('in-story', entries[0].isIntersecting);
    }, { threshold: 0.05 });
    io.observe(story);
  }

  function boot() {
    document.querySelectorAll('[data-mount-sme-roi]').forEach(mountSmeRoi);
    document.querySelectorAll('[data-mount-sql-sandbox]').forEach(mountSqlSandbox);
    initQuickView();
    initReveal();
    initStoryFieldGuard();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
