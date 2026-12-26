/* =====================================================================
   Sarach Sriklab Portfolio — UX/UI v5.0 Engine (ux100.js)
   Handles: Audience Lens, Recruiter 30s Brief, Cmd+K Command Palette,
   Keyboard Shortcuts, Stack Filters, Services Estimator, Scroll Progress,
   Copy-to-Clipboard, Playground Constellation, and Mobile Quick Dock.
   ===================================================================== */
(function () {
  'use strict';

  function t(en, th) { return (window.NB && window.NB.lang() === 'th') ? th : en; }
  function load(k, fb) { return window.NB ? window.NB.load(k, fb) : fb; }
  function save(k, v) { if (window.NB) window.NB.save(k, v); }
  function toast(msg) { if (window.NB && window.NB.toast) window.NB.toast(msg); }

  function copyText(text, okEn, okTh) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(t(okEn, okTh)); }).catch(fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(t(okEn, okTh)); } catch (e) {}
      ta.remove();
    }
  }

  /* ---------- 1. Scroll progress bar + Back to top ---------- */
  function initScrollChrome() {
    var bar = document.createElement('div');
    bar.className = 'ux-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'ux-top-btn';
    topBtn.setAttribute('aria-label', 'Back to top / กลับขึ้นด้านบน');
    topBtn.innerHTML = '<svg class="icon" viewBox="0 0 24 24"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(topBtn);

    function update() {
      var docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      topBtn.classList.toggle('show', window.scrollY > 420);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- 2. True 100% Audience Mode Switcher (Hiring / Client / Learner) ---------- */
  function renderMobileDock(lens) {
    var dock = document.querySelector('.ux-mobile-dock');
    if (!dock) {
      dock = document.createElement('nav');
      dock.className = 'ux-mobile-dock';
      dock.setAttribute('aria-label', 'Quick mobile navigation');
      document.body.appendChild(dock);
    }
    if (lens === 'client') {
      dock.innerHTML =
        '<a href="index.html#story"><span><span class="en">Hotel Case</span><span class="th">เคสโรงแรม</span></span></a>' +
        '<a href="services.html#sme-roi"><span><span class="en">ROI Calc</span><span class="th">คำนวณคุ้มค่า</span></span></a>' +
        '<a href="services.html#estimator"><span><span class="en">Estimate</span><span class="th">ประเมินราคา</span></span></a>' +
        '<a class="dock-accent" href="services.html#start"><span><span class="en">Contact</span><span class="th">ทักคุย</span></span></a>';
    } else if (lens === 'learner') {
      dock.innerHTML =
        '<a href="courses/course-sql-lesson.html"><span><span class="en">Free SQL</span><span class="th">SQL ฟรี</span></span></a>' +
        '<a href="playground.html#sql-sandbox"><span><span class="en">SQL Lab</span><span class="th">จับผิด SQL</span></span></a>' +
        '<a href="playground.html"><span><span class="en">Playground</span><span class="th">ลองเล่น</span></span></a>' +
        '<a class="dock-accent" href="courses.html"><span><span class="en">Courses</span><span class="th">คอร์สเรียน</span></span></a>';
    } else {
      dock.innerHTML =
        '<a href="projects.html"><span><span class="en">Work</span><span class="th">ผลงาน</span></span></a>' +
        '<a href="volve-analytics.html"><span><span class="en">Oil &amp; Gas</span><span class="th">Oil &amp; Gas</span></span></a>' +
        '<button type="button" data-open-brief><span><span class="en">30s Brief</span><span class="th">สรุป 30 วิ</span></span></button>' +
        '<a class="dock-accent" href="images/sarach-sriklab-resume.pdf" target="_blank" rel="noopener"><span>CV PDF</span></a>';
    }
  }

  function applyLens(lens) {
    if (lens !== 'hiring' && lens !== 'client' && lens !== 'learner') lens = 'hiring';
    save('nb-audience', lens);
    document.documentElement.setAttribute('data-audience', lens);
    document.querySelectorAll('.ux-audience-pill').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lens') === lens ? 'true' : 'false');
    });
    document.querySelectorAll('[data-only-lens]').forEach(function (el) {
      var allowed = (el.getAttribute('data-only-lens') || '').split(',');
      el.hidden = allowed.indexOf(lens) === -1;
    });
    renderMobileDock(lens);
    document.dispatchEvent(new CustomEvent('nb:audience', { detail: lens }));
  }

  function initAudienceBar() {
    var params = new URLSearchParams(location.search);
    var qLens = params.get('for');
    var page = document.body.getAttribute('data-page-lens');
    var initial = (qLens === 'hiring' || qLens === 'client' || qLens === 'learner')
      ? qLens
      : (page || load('nb-audience', 'hiring'));
    var bar = document.querySelector('.ux-audience-bar');
    if (bar) {
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('.ux-audience-pill');
        if (!b) return;
        applyLens(b.getAttribute('data-lens'));
      });
    }
    applyLens(initial);
  }

  /* ---------- 3. Hero Interactive Stack Filter ---------- */
  function initHeroStackFilter() {
    var wrap = document.querySelector('.ux-stack-filter');
    if (!wrap) return;
    var active = null;
    wrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.ux-stack-chip');
      if (!btn) return;
      var tag = btn.getAttribute('data-stack');
      active = (active === tag) ? null : tag;
      wrap.querySelectorAll('.ux-stack-chip').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-stack') === active ? 'true' : 'false');
      });
      document.querySelectorAll('.ledger li[data-tags]').forEach(function (li) {
        if (!active) { li.classList.remove('ux-match', 'ux-dim'); return; }
        var tags = (li.getAttribute('data-tags') || '').toLowerCase().split(',');
        var hit = tags.indexOf(active.toLowerCase()) > -1;
        li.classList.toggle('ux-match', hit);
        li.classList.toggle('ux-dim', !hit);
      });
    });
  }

  /* ---------- 4. Recruiter 30-Second Brief Drawer ---------- */
  var ROLE_FITS = {
    enterprise: {
      titleEn: '(Senior) Data Analyst · Enterprise & Energy / Oil & Gas',
      titleTh: '(Senior) Data Analyst · องค์กรใหญ่และพลังงาน (Oil & Gas)',
      points: [
        ['Google BigQuery & GCP (2+ yrs): Built Dataform ETL pipelines, Medallion Architecture (Bronze/Silver/Gold), and SCD Type 2 data marts at Minor Hotels.', 'Google BigQuery & GCP (2+ ปี): สร้าง Dataform ETL, Medallion Architecture และ SCD Type 2 data marts ที่ Minor Hotels'],
        ['Relational Databases & SQL: Advanced PostgreSQL, AWS Redshift, Presto SQL; tuned enterprise queries to cut dashboard load times by 30%.', 'Relational Databases & SQL: เชี่ยวชาญ PostgreSQL, Redshift, Presto SQL ปรับจูนคิวรีให้แดชบอร์ดเร็วขึ้น 30%'],
        ['Power BI & Governance Leadership: Led Power BI Centralization across 530+ hotels (DAX, Power Query, Star Schema, naming standards, catalog).', 'Power BI & Data Governance: นำโปรเจกต์ Power BI Centralization ครอบคลุม 530+ โรงแรม พร้อมมาตรฐานกลาง'],
        ['Upstream Oil & Gas Domain Readiness: Built the interactive Equinor Volve Field Well Production Data Mart (BOPD, Water Cut %, GOR, Uptime %).', 'ความพร้อมสาย Oil & Gas: สร้างแล็บ Equinor Volve Field Data Mart โชว์ KPI หลุมผลิตจริง (BOPD, Water Cut %, GOR, Uptime %)']
      ]
    },
    ae: {
      titleEn: 'Analytics Engineer · dbt & Modern Data Warehouse',
      titleTh: 'Analytics Engineer · dbt และ Modern Data Warehouse',
      points: [
        ['Single Source of Truth at Juzmatch: Consolidated cross-team KPIs into one version-controlled dbt project on AWS Redshift/S3 with automated tests.', 'Single Source of Truth ที่ Juzmatch: รวม KPI ทุกทีมเข้า dbt project กลางบน Redshift/S3 พร้อมเทสต์อัตโนมัติ'],
        ['Star Schema & BI-as-Code: Migrated fragmented report logic into reusable dimensional models and git-reviewed Evidence reports.', 'Star Schema & BI-as-Code: ย้าย logic รายงานที่กระจัดกระจายเข้าโมเดลกลางและรายงานแบบโค้ดใน git'],
        ['End-to-End Pipeline Craft: Production experience with Dataform, dbt, Apache Airflow, AWS→GCP migration, and CI data contracts (139 checks).', 'Pipeline ครบวงจร: ทำจริงทั้ง Dataform, dbt, Airflow, ย้าย AWS→GCP และ CI data tests 139 เคส']
      ]
    },
    bi: {
      titleEn: 'BI Specialist · Power BI & Self-Service Enablement',
      titleTh: 'BI Specialist · Power BI และ Self-Service Enablement',
      points: [
        ['Enterprise Scale: Consolidated Europe, Australia, and Thailand into one executive view for 530+ properties (One Minor + Performance Quadrant).', 'สเกลองค์กรระดับภูมิภาค: รวมยุโรป ออสเตรเลีย ไทย เป็นภาพเดียวสำหรับโรงแรม 530+ แห่ง'],
        ['Data Accuracy Track Record: Raised GA4 accuracy 80%→100% (Predictive) and operational accuracy 60%→90% (DHL Supply Chain).', 'ผลงานคุณภาพข้อมูล: ยกระดับความถูกต้อง GA4 จาก 80%→100% และข้อมูลปฏิบัติการจาก 60%→90%'],
        ['Stakeholder Adoption: Trained non-technical teams across regions on self-service analytics so meetings focus on decisions, not debating numbers.', 'การผลักดันการใช้งานจริง: อบรมผู้ใช้ข้ามภูมิภาคให้ทำ Self-Service ได้ ลดการถกเถียงตัวเลขในห้องประชุม']
      ]
    }
  };

  function buildBriefDrawer() {
    if (document.getElementById('ux-brief-backdrop')) return;
    var el = document.createElement('div');
    el.id = 'ux-brief-backdrop';
    el.className = 'ux-drawer-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '30-Second Recruiter Brief');
    el.innerHTML =
      '<div class="ux-drawer">' +
        '<div class="ux-drawer-head">' +
          '<div><p class="kicker" style="margin-bottom:6px"><span class="en">30-Second Recruiter Brief</span><span class="th">สรุป 30 วินาทีสำหรับ Recruiter</span></p>' +
          '<h2 style="font-size:1.55rem">Sarach Sriklab (Aou)</h2>' +
          '<p class="small muted" style="margin-top:4px"><span class="en">Bangkok, Thailand (Hybrid / Remote) · B.Eng. &amp; M.Eng. SIIT Thammasat (English Program)</span><span class="th">กรุงเทพฯ (ไฮบริด / รีโมต) · วศ.บ. &amp; วศ.ม. SIIT ธรรมศาสตร์ (หลักสูตรนานาชาติ)</span></p></div>' +
          '<button type="button" class="ux-close-btn" data-close-brief aria-label="Close">✕</button>' +
        '</div>' +
        '<div class="ux-mini-kpis">' +
          '<div class="ux-mini-kpi"><b>5 yrs</b><small><span class="en">Data &amp; BI exp</span><span class="th">ประสบการณ์</span></small></div>' +
          '<div class="ux-mini-kpi"><b>2+ yrs</b><small>BigQuery / GCP</small></div>' +
          '<div class="ux-mini-kpi"><b>30%</b><small><span class="en">Faster Power BI</span><span class="th">BI เร็วขึ้น</span></small></div>' +
        '</div>' +
        '<div>' +
          '<p class="small muted" style="margin-bottom:8px"><span class="en">Select role lens to verify fit:</span><span class="th">เลือกตำแหน่งเพื่อดูความตรงโจทย์:</span></p>' +
          '<div class="ux-role-tabs" role="tablist">' +
            '<button type="button" class="ux-role-tab" data-role="enterprise" aria-selected="true"><span class="en">Senior DA · Enterprise/O&amp;G</span><span class="th">Senior DA · องค์กร/พลังงาน</span></button>' +
            '<button type="button" class="ux-role-tab" data-role="ae" aria-selected="false">Analytics Engineer</button>' +
            '<button type="button" class="ux-role-tab" data-role="bi" aria-selected="false">Power BI Specialist</button>' +
          '</div>' +
        '</div>' +
        '<div class="ux-fit-card" id="ux-fit-card"></div>' +
        '<div>' +
          '<p class="small muted" style="margin-bottom:8px"><span class="en">Quick actions &amp; one-click copy:</span><span class="th">คำสั่งด่วนและคัดลอกในคลิกเดียว:</span></p>' +
          '<div class="ux-quick-copy">' +
            '<a class="btn small" href="images/sarach-sriklab-resume.pdf" target="_blank" rel="noopener"><span class="en">Download CV (PDF)</span><span class="th">ดาวน์โหลด CV (PDF)</span></a>' +
            '<a class="btn small ghost" href="tel:+66625469797">+66-62546-9797</a>' +
            '<button type="button" class="ux-copy-btn" data-copy-email><span class="en">Copy email</span><span class="th">คัดลอกอีเมล</span></button>' +
            '<button type="button" class="ux-copy-btn" data-copy-phone><span class="en">Copy phone</span><span class="th">คัดลอกเบอร์โทร</span></button>' +
            '<button type="button" class="ux-copy-btn" data-copy-pitch><span class="en">Copy 3-line summary</span><span class="th">คัดลอกสรุป 3 บรรทัด</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    function renderRole(key) {
      var r = ROLE_FITS[key] || ROLE_FITS.enterprise;
      el.querySelectorAll('.ux-role-tab').forEach(function (b) {
        b.setAttribute('aria-selected', b.getAttribute('data-role') === key ? 'true' : 'false');
      });
      var card = el.querySelector('#ux-fit-card');
      card.innerHTML =
        '<h3 style="font-size:1rem"><span class="en">' + r.titleEn + '</span><span class="th">' + r.titleTh + '</span></h3>' +
        '<ul class="ux-fit-list">' +
        r.points.map(function (p) {
          return '<li><span class="ux-chk">✓</span><span><span class="en">' + p[0] + '</span><span class="th">' + p[1] + '</span></span></li>';
        }).join('') +
        '</ul>';
    }
    renderRole('enterprise');

    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('[data-close-brief]')) { el.classList.remove('open'); return; }
      var tab = e.target.closest('.ux-role-tab');
      if (tab) { renderRole(tab.getAttribute('data-role')); return; }
      if (e.target.closest('[data-copy-email]')) copyText('sarach.srik@gmail.com', 'Copied: sarach.srik@gmail.com', 'คัดลอกอีเมลแล้ว: sarach.srik@gmail.com');
      if (e.target.closest('[data-copy-phone]')) copyText('+66-62546-9797', 'Copied: +66-62546-9797', 'คัดลอกเบอร์โทรแล้ว: 062-546-9797');
      if (e.target.closest('[data-copy-pitch]')) {
        copyText(
          'Sarach Sriklab — Senior-track Data Analyst & Analytics Engineer (5 yrs). 2+ yrs Google BigQuery/GCP & Dataform ETL, Power BI Centralization across 530+ hotels (30% faster), dbt/Redshift Star Schema at Juzmatch, M.Eng. & B.Eng. SIIT Thammasat. Portfolio: https://sarach-analytics.github.io/sarach-portfolio-website/',
          'Copied 3-line executive summary',
          'คัดลอกสรุป 3 บรรทัดเรียบร้อย'
        );
      }
    });
  }

  function openBrief() {
    buildBriefDrawer();
    document.getElementById('ux-brief-backdrop').classList.add('open');
  }

  /* ---------- 5. Command Palette (Cmd+K / Ctrl+K / /) ---------- */
  var CMD_ITEMS = [
    { en: 'Open Oil & Gas Data Mart (Volve Field)', th: 'เปิดแล็บ Oil & Gas Data Mart (Volve Field)', group: 'Showcase', run: function () { location.href = 'volve-analytics.html'; } },
    { en: 'Open 30-Second Recruiter Brief', th: 'เปิดสรุป 30 วินาทีสำหรับ Recruiter', group: 'Recruiter', run: function () { openBrief(); } },
    { en: 'Download Latest CV (PDF)', th: 'ดาวน์โหลดเรซูเม่ล่าสุด (PDF)', group: 'Recruiter', run: function () { window.open('images/sarach-sriklab-resume.pdf', '_blank'); } },
    { en: 'Copy Personal Email (sarach.srik@gmail.com)', th: 'คัดลอกอีเมลส่วนตัว (sarach.srik@gmail.com)', group: 'Action', run: function () { copyText('sarach.srik@gmail.com', 'Copied sarach.srik@gmail.com', 'คัดลอกอีเมลแล้ว'); } },
    { en: 'Go to Home & Data Story', th: 'ไปหน้าแรกและ Data Story', group: 'Navigate', run: function () { location.href = 'index.html'; } },
    { en: 'Go to All Work & Case Studies', th: 'ไปหน้าผลงานทั้งหมด', group: 'Navigate', run: function () { location.href = 'projects.html'; } },
    { en: 'Go to Interactive Playground (Echo + Games)', th: 'ไปหน้า Playground (ถาม Echo + เกม)', group: 'Navigate', run: function () { location.href = 'playground.html'; } },
    { en: 'Go to Services & Scope Estimator', th: 'ไปหน้าบริการและตัวประเมินขอบเขตงาน', group: 'Navigate', run: function () { location.href = 'services.html#estimator'; } },
    { en: 'Go to About & Skills Matrix', th: 'ไปหน้าเกี่ยวกับผมและ Skills Matrix', group: 'Navigate', run: function () { location.href = 'about.html'; } },
    { en: 'Go to NorthBear Courses', th: 'ไปหน้าคอร์สเรียน NorthBear', group: 'Navigate', run: function () { location.href = 'courses.html'; } },
    { en: 'Go to Writing & Technical Articles', th: 'ไปหน้าบทความเทคนิค', group: 'Navigate', run: function () { location.href = 'blog.html'; } },
    { en: 'Switch Audience: Hiring Manager', th: 'สลับมุมมอง: Hiring Manager', group: 'Audience', run: function () { if (document.querySelector('.ux-audience-bar')) applyLens('hiring'); else location.href = 'index.html?for=hiring'; } },
    { en: 'Switch Audience: Business / SME Client', th: 'สลับมุมมอง: เจ้าของธุรกิจ / SME', group: 'Audience', run: function () { if (document.querySelector('.ux-audience-bar')) applyLens('client'); else location.href = 'index.html?for=client'; } },
    { en: 'Switch Audience: Data Learner', th: 'สลับมุมมอง: ผู้เรียนสาย Data', group: 'Audience', run: function () { if (document.querySelector('.ux-audience-bar')) applyLens('learner'); else location.href = 'index.html?for=learner'; } },
    { en: 'Toggle Light / Dark Theme', th: 'สลับโหมดสว่าง / มืด', group: 'Preference', run: function () { var b = document.querySelector('.theme-btn'); if (b) b.click(); } },
    { en: 'Switch Language (EN / TH)', th: 'สลับภาษา (EN / TH)', group: 'Preference', run: function () { var b = document.querySelector('.lang-btn'); if (b) b.click(); } }
  ];

  function buildCmdPalette() {
    if (document.getElementById('ux-cmd-backdrop')) return;
    var el = document.createElement('div');
    el.id = 'ux-cmd-backdrop';
    el.className = 'ux-cmd-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Command Palette');
    el.innerHTML =
      '<div class="ux-cmd">' +
        '<div class="ux-cmd-input-row">' +
          '<span style="color:var(--ux-accent-ink);font-weight:700">⌘</span>' +
          '<input id="ux-cmd-in" type="text" autocomplete="off" placeholder="Search pages, Volve Oil & Gas lab, CV, actions...">' +
          '<button type="button" class="ux-close-btn" style="width:28px;height:28px;font-size:.8rem" data-close-cmd aria-label="Close">✕</button>' +
        '</div>' +
        '<div class="ux-cmd-list" id="ux-cmd-list"></div>' +
        '<div class="ux-cmd-foot"><span>↑↓ Navigate · Enter Open · Esc Close</span><span>Shortcuts: ⌘K · R (Brief) · L (Lang)</span></div>' +
      '</div>';
    document.body.appendChild(el);

    var input = el.querySelector('#ux-cmd-in');
    var list = el.querySelector('#ux-cmd-list');
    var sel = 0;
    var shown = CMD_ITEMS.slice();

    function render(q) {
      var needle = (q || '').trim().toLowerCase();
      shown = CMD_ITEMS.filter(function (it) {
        return !needle || (it.en + ' ' + it.th + ' ' + it.group).toLowerCase().indexOf(needle) > -1;
      });
      sel = 0;
      list.innerHTML = shown.map(function (it, idx) {
        return '<button type="button" class="ux-cmd-item' + (idx === 0 ? ' active' : '') + '" data-idx="' + idx + '">' +
          '<span>' + t(it.en, it.th) + '</span><small>' + it.group + '</small></button>';
      }).join('') || '<div class="small muted" style="padding:14px">' + t('No matching commands.', 'ไม่พบคำสั่งที่ตรงกัน') + '</div>';
    }

    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); highlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); highlight(); }
      else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); closeCmd(); shown[sel].run(); }
    });
    function highlight() {
      list.querySelectorAll('.ux-cmd-item').forEach(function (b, i) { b.classList.toggle('active', i === sel); });
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest('.ux-cmd-item');
      if (!b) return;
      var item = shown[Number(b.getAttribute('data-idx'))];
      closeCmd();
      if (item) item.run();
    });
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('[data-close-cmd]')) closeCmd();
    });

    el._open = function () {
      input.value = '';
      input.placeholder = t('Search pages, Volve Oil & Gas lab, CV, actions...', 'ค้นหาหน้า, แล็บ Oil & Gas, CV, คำสั่งด่วน...');
      render('');
      el.classList.add('open');
      setTimeout(function () { input.focus(); }, 20);
    };
  }
  function openCmd() { buildCmdPalette(); document.getElementById('ux-cmd-backdrop')._open(); }
  function closeCmd() { var el = document.getElementById('ux-cmd-backdrop'); if (el) el.classList.remove('open'); }

  /* ---------- 6. Projects Dual Category + Stack Filter ---------- */
  function initProjectsFilter() {
    var rows = document.querySelectorAll('#work-rows .row');
    if (!rows.length) return;
    var cat = 'all', tech = 'all';

    function apply() {
      var visible = 0;
      rows.forEach(function (r) {
        var kindOk = (cat === 'all' || r.getAttribute('data-kind') === cat);
        var tags = (r.getAttribute('data-stack') || r.textContent || '').toLowerCase();
        var techOk = (tech === 'all' || tags.indexOf(tech.toLowerCase()) > -1);
        var show = kindOk && techOk;
        r.hidden = !show;
        if (show) visible++;
      });
      var cnt = document.getElementById('work-count');
      if (cnt) cnt.textContent = t('Showing ' + visible + ' of ' + rows.length + ' projects', 'แสดง ' + visible + ' จาก ' + rows.length + ' ผลงาน');
    }

    document.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    document.querySelectorAll('[data-tech]').forEach(function (b) {
      b.addEventListener('click', function () {
        tech = b.getAttribute('data-tech');
        document.querySelectorAll('[data-tech]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    document.addEventListener('nb:lang', apply);
    apply();
  }

  /* ---------- 7. Services Interactive Scope & Timeline Estimator ---------- */
  function initServicesEstimator() {
    var root = document.getElementById('ux-scope-estimator');
    if (!root) return;
    var state = { svc: 'echo', ready: 'messy', team: 'small' };
    var MATRIX = {
      echo: {
        nameEn: 'Done-for-you Echo Setup', nameTh: 'ติดตั้งผู้ช่วยข้อมูล AI (Echo) พร้อมใช้', formVal: 'Done-for-you Echo',
        days: { clean: '3–5 days', messy: '1–2 weeks', scattered: '2–3 weeks' },
        priceEn: { clean: '$499 – $750', messy: '$750 – $1,200', scattered: '$1,200 – $1,800' },
        priceTh: { clean: '฿17,500 – ฿26,000', messy: '฿26,000 – ฿42,000', scattered: '฿42,000 – ฿62,000' },
        stepEn: 'Send 1 sample spreadsheet (anonymized). I review the structure and send a fixed-price plan within 48 hours.',
        stepTh: 'ส่งไฟล์ตัวอย่าง 1 ชุด (ลบข้อมูลลับออกได้) ผมตรวจโครงสร้างแล้วส่งแผนและราคาคงที่ให้ภายใน 48 ชม.'
      },
      health: {
        nameEn: 'Data Health Check & Action Plan', nameTh: 'ตรวจสุขภาพข้อมูลและแผนแก้จุดรั่ว', formVal: 'Data health check',
        days: { clean: '3–4 days', messy: '5–7 days', scattered: '1–2 weeks' },
        priceEn: { clean: '฿12,000 – ฿18,000', messy: '฿18,000 – ฿30,000', scattered: '฿30,000 – ฿45,000' },
        priceTh: { clean: '฿12,000 – ฿18,000', messy: '฿18,000 – ฿30,000', scattered: '฿30,000 – ฿45,000' },
        stepEn: 'We pinpoint why department numbers disagree and rank the highest-ROI fixes first.',
        stepTh: 'หาจุดที่ตัวเลขแต่ละแผนกไม่ตรงกัน และเรียงลำดับสิ่งที่ควรแก้ก่อนให้เห็นผลเร็วที่สุด'
      },
      bi: {
        nameEn: 'Executive Dashboard & Clean Data Hub', nameTh: 'แดชบอร์ดผู้บริหารและศูนย์รวมข้อมูลกลาง', formVal: 'Dashboard Development',
        days: { clean: '1–2 weeks', messy: '2–4 weeks', scattered: '4–6 weeks' },
        priceEn: { clean: '฿25,000 – ฿45,000', messy: '฿45,000 – ฿80,000', scattered: '฿80,000+' },
        priceTh: { clean: '฿25,000 – ฿45,000', messy: '฿45,000 – ฿80,000', scattered: '฿80,000+' },
        stepEn: 'Align key profit/sales metrics once, then build clean dashboards your team can open on phone or laptop.',
        stepTh: 'ตกลงตัวเลขกำไร-ยอดขายให้ตรงกันทุกแผนก แล้วสร้างแดชบอร์ดที่เปิดดูง่ายทั้งบนคอมและมือถือ'
      },
      train: {
        nameEn: 'Team Workshop / 1-on-1 Coaching', nameTh: 'เวิร์กช็อปทีม / สอนตัวต่อตัว', formVal: 'Training',
        days: { clean: '1–2 sessions', messy: '2–4 sessions', scattered: '4–6 sessions' },
        priceEn: { clean: 'From ฿799 / hr', messy: '฿12,000 – ฿25,000 / workshop', scattered: '฿25,000 – ฿45,000 / program' },
        priceTh: { clean: 'เริ่มต้น ฿799 / ชม.', messy: '฿12,000 – ฿25,000 / เวิร์กช็อป', scattered: '฿25,000 – ฿45,000 / โปรแกรม' },
        stepEn: 'Hands-on training using your team’s real spreadsheets, BI reports, and AI workflows.',
        stepTh: 'สอนลงมือทำจริงด้วยไฟล์และโจทย์ธุรกิจจริงของทีมคุณ ใช้งานต่อเองได้ทันที'
      }
    };

    function render() {
      var m = MATRIX[state.svc];
      var priceStr = t(m.priceEn[state.ready], m.priceTh[state.ready]);
      var mult = state.team === 'org' ? ' (multi-team alignment included)' : '';
      var multTh = state.team === 'org' ? ' (รวมจัดระเบียบหลายแผนก)' : '';
      root.querySelectorAll('.ux-est-btn').forEach(function (b) {
        var g = b.getAttribute('data-est-group'), v = b.getAttribute('data-est-val');
        b.setAttribute('aria-pressed', state[g] === v ? 'true' : 'false');
      });
      var out = document.getElementById('ux-est-result');
      if (!out) return;
      out.innerHTML =
        '<div>' +
          '<p class="small muted">' + t('Recommended track', 'แนวทางที่แนะนำ') + '</p>' +
          '<div class="ux-est-val">' + t(m.nameEn, m.nameTh) + '</div>' +
          '<p class="small" style="margin-top:6px"><b>' + t('Timeline:', 'ระยะเวลา:') + '</b> ' + m.days[state.ready] + ' &nbsp;·&nbsp; <b>' + t('Est. budget:', 'งบประมาณคร่าวๆ:') + '</b> ' + priceStr + '</p>' +
          '<p class="small muted" style="margin-top:8px">' + t(m.stepEn + mult, m.stepTh + multTh) + '</p>' +
        '</div>' +
        '<div><button type="button" class="btn small" id="ux-est-apply">' + t('Prefill inquiry form below', 'นำข้อมูลนี้ไปกรอกฟอร์มด้านล่าง') + '</button></div>';
      var applyBtn = document.getElementById('ux-est-apply');
      if (applyBtn) {
        applyBtn.addEventListener('click', function () {
          var sel = document.getElementById('s-type');
          var msg = document.getElementById('s-msg');
          if (sel) sel.value = m.formVal;
          if (msg && !msg.value.trim()) {
            msg.value = t(
              'Interested in ' + m.nameEn + ' (data state: ' + state.ready + ', team: ' + state.team + '). Estimated range: ' + priceStr + '.',
              'สนใจบริการ ' + m.nameTh + ' (สถานะข้อมูล: ' + state.ready + ', ขนาดทีม: ' + state.team + ') งบประมาณคร่าวๆ ' + priceStr
            );
          }
          var target = document.getElementById('start');
          if (target) target.scrollIntoView({ behavior: 'smooth' });
          toast(t('Form prefilled with your estimate', 'กรอกข้อมูลประเมินลงฟอร์มให้แล้วครับ'));
        });
      }
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('.ux-est-btn');
      if (!b) return;
      state[b.getAttribute('data-est-group')] = b.getAttribute('data-est-val');
      render();
    });
    document.addEventListener('nb:lang', render);
    render();
  }

  /* ---------- 8. Playground North Stars Constellation Tracker ---------- */
  function initConstellation() {
    var box = document.getElementById('ux-constellation');
    if (!box) return;
    var ITEMS = [
      { id: 'story', href: 'index.html#story', en: 'Data Story', th: 'Data Story' },
      { id: 'slider', href: 'index.html#decide', en: 'Decision Slider', th: 'แถบตัดสินใจ' },
      { id: 'echo', href: '#echo', en: 'Ask Echo', th: 'ถาม Echo' },
      { id: 'chart', href: '#spot', en: 'Spot Chart', th: 'จับผิดกราฟ' },
      { id: 'metric', href: '#metric', en: 'Pick Metric', th: 'เลือก Metric' },
      { id: 'health', href: '#health', en: 'Health Check', th: 'ตรวจข้อมูล' }
    ];
    function paint() {
      var have = load('nb-stars', []);
      box.innerHTML =
        '<div><b style="color:var(--navy-deep)">' + t('North Star Progress: ', 'ความคืบหน้า North Star: ') + have.length + '/6</b>' +
        '<p class="small muted">' + t('Explore the demos to light up all 6 stars.', 'ลองเล่นแต่ละชิ้นเพื่อเก็บครบ 6 ดวง') + '</p></div>' +
        '<div class="ux-stars-track">' + ITEMS.map(function (s) {
          var ok = have.indexOf(s.id) > -1;
          return '<a class="ux-star-pip' + (ok ? ' got' : '') + '" href="' + s.href + '">' + (ok ? '★ ' : '☆ ') + t(s.en, s.th) + '</a>';
        }).join('') + '</div>';
    }
    paint();
    window.addEventListener('storage', paint);
    document.addEventListener('nb:lang', paint);
    document.addEventListener('click', function () { setTimeout(paint, 120); });
  }

  /* ---------- 9. Mobile Thumb Dock ---------- */
  function initMobileDock() {
    renderMobileDock(load('nb-audience', 'hiring'));
  }

  /* ---------- 10. Global Triggers & Keyboard Shortcuts ---------- */
  function initGlobalShortcuts() {
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-open-brief]')) { e.preventDefault(); openBrief(); }
      if (e.target.closest('[data-open-cmd]')) { e.preventDefault(); openCmd(); }
      var copyBtn = e.target.closest('[data-copy-text]');
      if (copyBtn) {
        e.preventDefault();
        var val = copyBtn.getAttribute('data-copy-text');
        copyText(val, 'Copied: ' + val, 'คัดลอกแล้ว: ' + val);
      }
    });
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); openCmd(); return;
      }
      if (e.key === 'Escape') {
        closeCmd();
        var br = document.getElementById('ux-brief-backdrop');
        if (br) br.classList.remove('open');
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); openCmd(); }
      else if (e.key.toLowerCase() === 'r') { openBrief(); }
      else if (e.key.toLowerCase() === 'l') { var lb = document.querySelector('.lang-btn'); if (lb) lb.click(); }
    });
  }

  function boot() {
    initScrollChrome();
    initAudienceBar();
    initHeroStackFilter();
    initProjectsFilter();
    initServicesEstimator();
    initConstellation();
    initMobileDock();
    initGlobalShortcuts();
  }

  window.UX100 = { openBrief: openBrief, openCmd: openCmd, applyLens: applyLens, copyText: copyText };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
