(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const items = s => Array.from(document.querySelectorAll(s));
  const html = document.documentElement;
  const params = new URLSearchParams(location.search);
  const modes = ['hiring', 'client', 'learner'];

  function loadStore(k, fb) {
    try { const v = localStorage.getItem(k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; }
  }
  function saveStore(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  let mode = modes.includes(params.get('for')) ? params.get('for') : (modes.includes(loadStore('nb-audience', '')) ? loadStore('nb-audience', 'hiring') : 'hiring');
  let thai = params.has('lang') ? params.get('lang') === 'th' : loadStore('nb-lang', 'en') === 'th';
  let dark = params.has('theme') ? params.get('theme') === 'dark' : loadStore('nb-theme', 'light') === 'dark';
  let cursor = 7; // Jan 2026 peak month
  let activeSkill = 'all';
  let briefRole = 'da';
  let playTimer = null;
  let toastTimer = null;

  const months = window.NB_DATA.monthly.slice(-12);
  const t = (en, th) => thai ? th : en;

  const icons = {
    ne:'M5 19 19 5M6 5h13v13', down:'M12 3v17m-7-7 7 7 7-7', up:'M12 21V4m-7 7 7-7 7 7',
    right:'m9 5 7 7-7 7', left:'m15 5-7 7 7 7', plus:'M12 4v16M4 12h16', x:'m5 5 14 14M19 5 5 19',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
    globe:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M2.5 12h19M12 2.5q-8 9.5 0 19 8-9.5 0-19Z',
    moon:'M21 13A9 9 0 0 1 11 3a9.1 9.1 0 1 0 10 10Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
    menu:'M3 7h18M3 17h18', pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    mail:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M2 6l10 7 10-7',
    in:'M4 8v12h3V8ZM4 4.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M11 20V8h3v2q1-2 3.5-2 4 0 4 5v7H18v-7q0-2-2-2t-2 2v7Z',
    git:'M9 22v-3c-4 1-4-2-6-2.8M15 22v-4a3 3 0 0 0-1-2.4c3.7-.4 6-2 6-6a5 5 0 0 0-1.4-3.8A5 5 0 0 0 18.4 2S17 1.6 14.5 3a12 12 0 0 0-5 0C7 1.6 5.6 2 5.6 2a5 5 0 0 0-.2 3.8A5 5 0 0 0 4 9.6c0 4 2.3 5.6 6 6a3 3 0 0 0-1 2.4v1',
    chart:'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
    bed:'M3 19V5m0 11h18v3m0-3v-5q0-2-2-2h-7v7M9 10a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 1 1 3.6 0',
    case:'M4 7h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M9 7V5q0-2 2-2h2q2 0 2 2v2M2 12q10 4 20 0M12 12v3',
    timer:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4m-2 4V1m6 6 2-2m-8 9 3-5',
    hotel:'M2 21h20M5 21V4q0-2 2-2h10q2 0 2 2v17M9 6h1m4 0h1m-6 4h1m4 0h1M10 21v-6h4v6',
    layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    copy:'M9 9h10q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2M5 15H4q-2 0-2-2V4q0-2 2-2h9q2 0 2 2v1',
    brief:'M4 7h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M9 7V5q0-2 2-2h2q2 0 2 2v2',
    phone:'M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L9.1 10.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.8.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z',
    play:'M6 4l14 8-14 8V4Z',
    pause:'M7 5h3v14H7ZM14 5h3v14h-3Z',
    spark:'M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2Z',
    book:'M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2ZM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8Z'
  };
  const svg = key => '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (icons[key] || '') + '"/></svg>';
  items('[data-icon]').forEach(el => { el.innerHTML = svg(el.dataset.icon); });
  const strings = items('[data-th]').map(el => [el, el.textContent, el.dataset.th]);

  const jobs = [
    {
      co: 'Juzmatch', role: 'Data Analytics Specialist',
      start: 'Jul 2026', end: 'Present', startTh: 'ก.ค. 2026', endTh: 'ปัจจุบัน',
      skills: ['sql', 'dbt', 'powerbi', 'python', 'cloud'],
      tags: ['dbt', 'Redshift', 'Power BI', 'SQL', 'Python'],
      impactEn: 'Unified 5 business units onto 1 Star Schema & KPI Dictionary',
      impactTh: 'รวม 5 แผนกหลักสู่ 1 โมเดลกลาง dbt/Redshift',
      en: 'Centralized Star Schema data marts & Single Source of Truth KPIs across Sales, Marketing, Finance, CRM, and Operations — cutting duplicate Power BI logic.',
      th: 'วางโมเดลข้อมูลกลางและ KPI Data Dictionary ทั้งบริษัท — รวมข้อมูล 5 แผนกหลัก (Sales, Marketing, Finance, CRM, Ops) เข้าสู่ 1 โมเดลกลาง dbt/Redshift ลดสูตรซ้ำซ้อนใน Power BI'
    },
    {
      co: 'Minor Hotels', role: 'BI Specialist',
      start: 'Feb 2024', end: 'Jun 2026', startTh: 'ก.พ. 2024', endTh: 'มิ.ย. 2026',
      skills: ['bigquery', 'dbt', 'powerbi', 'sql', 'cloud'],
      tags: ['BigQuery', 'Dataform', 'Power BI', 'AWS → GCP', 'DAX'],
      impactEn: '530+ hotels unified · 30% faster Power BI load time',
      impactTh: 'รวมรายงานโรงแรม 530+ แห่ง · โหลดแดชบอร์ดเร็วขึ้น 30%',
      en: 'Built Google BigQuery Dataform ETL pipelines and the One Minor view across 530+ hotels, leading Power BI Centralization and AWS-to-GCP migration.',
      th: 'สร้าง Dataform ETL บน BigQuery และรวมรายงานโรงแรม 530+ แห่ง — เร่งโหลดแดชบอร์ดเร็วขึ้น 30% นำ Power BI Centralization และย้าย AWS→GCP'
    },
    {
      co: 'Predictive', role: 'Data Analyst',
      start: 'Jul 2022', end: 'Aug 2023', startTh: 'ก.ค. 2022', endTh: 'ส.ค. 2023',
      skills: ['sql', 'python'],
      tags: ['SQL', 'Python', 'GA4', 'Measurement Protocol'],
      impactEn: 'Raised GA4 tracking accuracy from 80% → 100%',
      impactTh: 'ยกระดับความถูกต้องข้อมูล GA4 จาก 80% → 100%',
      en: 'Audited source accuracy and reconciled online retail/e-commerce transactions against backend records using Measurement Protocol.',
      th: 'ตรวจสอบความถูกต้องแหล่งข้อมูลและกระทบยอดหลังบ้านลูกค้า retail/e-commerce — ยกระดับความถูกต้องข้อมูล GA4 จาก 80% เป็น 100% ผ่าน Measurement Protocol'
    },
    {
      co: 'DHL Supply Chain', role: 'Data Analyst',
      start: 'Oct 2021', end: 'Jun 2022', startTh: 'ต.ค. 2021', endTh: 'มิ.ย. 2022',
      skills: ['sql', 'powerbi'],
      tags: ['SQL', 'Power BI', 'Logistics KPIs'],
      impactEn: 'Improved raw operational data accuracy from 60% → 90%',
      impactTh: 'ยกระดับความถูกต้องข้อมูลดิบจาก 60% → 90%',
      en: 'Built operational reporting and Power BI dashboards for audit and carrier management teams, standardizing raw source feeds.',
      th: 'สร้างระบบรายงานปฏิบัติการและ Power BI ให้ทีม audit และผู้จัดการขนส่ง — ยกระดับความถูกต้องข้อมูลดิบจาก 60% เป็น 90%'
    }
  ];

  const briefData = {
    da: {
      en: [
        '5 years end-to-end analytics across Hospitality (530+ hotels), Proptech, Retail, and Logistics.',
        '2+ years production Google BigQuery / GCP + SQL / PostgreSQL / Redshift & Star Schema data marts.',
        'Proven data accuracy impact: GA4 80% → 100% (Predictive) and operational data 60% → 90% (DHL).',
        'Personal project — Volve Oil & Gas Lab. I used simulated well data to explore production decline and water cut.'
      ],
      th: [
        'ประสบการณ์สาย Data ครบวงจร 5 ปี ในธุรกิจโรงแรม 530+ แห่ง อสังหาฯ ค้าปลีก และโลจิสติกส์',
        'เชี่ยวชาญ Google BigQuery / GCP (2+ ปี), SQL, Redshift และออกแบบ Star Schema Data Mart',
        'ผลงานยกระดับคุณภาพข้อมูลจริง: GA4 80% → 100% (Predictive) และข้อมูลดิบ 60% → 90% (DHL)',
        'โปรเจกต์ส่วนตัว Volve Oil & Gas Lab ผมใช้ข้อมูลจำลองเพื่อวิเคราะห์แนวโน้มการผลิตและสัดส่วนน้ำในแต่ละหลุม'
      ]
    },
    ae: {
      en: [
        'Unified 5 business units at Juzmatch onto 1 dbt/Redshift Star Schema & KPI Data Dictionary.',
        'Built BigQuery Dataform ETL & led AWS → GCP cloud migration at Minor Hotels.',
        'Open-source dbt + DuckDB repo with 139 automated CI data quality tests (grain & satang-level reconciliation).'
      ],
      th: [
        'รวมข้อมูล 5 แผนกหลักที่ Juzmatch สู่ 1 โมเดลกลาง dbt/Redshift และ KPI Data Dictionary',
        'พัฒนา Dataform ETL บน BigQuery และนำทีมย้ายระบบจาก AWS → GCP ที่ Minor Hotels',
        'มีโปรเจกต์ dbt + DuckDB เปิดโค้ดจริงพร้อมเทสต์อัตโนมัติ 139 เคสบน GitHub Actions CI'
      ]
    },
    bi: {
      en: [
        'Led Power BI Centralization for 530+ hotels at Minor Hotels, cutting dashboard load time by 30%.',
        'Designs thin-layer DAX over governed Gold marts so departments never argue over conflicting KPIs.',
        'Hands-on stakeholder enablement & training (also founder of NorthBear free SQL/BI courses).'
      ],
      th: [
        'นำโปรเจกต์ Power BI Centralization ให้โรงแรม 530+ แห่งที่ Minor Hotels โหลดเร็วขึ้น 30%',
        'วางสูตร DAX แบบคลีนบน Gold Data Mart ให้ทุกแผนกใช้ตัวเลขชุดเดียวกันไม่ขัดแย้งกัน',
        'สื่อสารกับผู้บริหารและสอนทีมใช้งานจริงได้ (ผู้ก่อตั้งแหล่งเรียนฟรี SQL/BI NorthBear)'
      ]
    }
  };

  function toast(msg) {
    const el = $('#a-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function copyText(text, label) {
    const done = () => toast(label);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) {}
    ta.remove();
  }

  function drawMonth() {
    const m = months[cursor];
    const prev = months[(cursor + months.length - 1) % months.length];
    const occ = (100 * m.sold / m.avail).toFixed(1);
    const revpar = Math.round(m.room / m.avail);
    const mom = Math.round(((m.total - prev.total) / prev.total) * 100);
    const maxTotal = Math.max(...months.map(x => x.total));
    const isPeak = m.total >= maxTotal * 0.96;
    const label = new Intl.DateTimeFormat(t('en-US', 'th-TH-u-ca-gregory'), {
      month: 'short', year: 'numeric', timeZone: 'UTC'
    }).format(new Date(m.m + '-01T00:00:00Z'));

    $('#a-month').value = label;
    $('#a-total').textContent = '฿' + (m.total / 1e6).toFixed(2) + 'M';
    $('#a-revpar').textContent = 'RevPAR ฿' + revpar.toLocaleString('en');
    const deltaEl = $('#a-delta');
    deltaEl.textContent = (mom >= 0 ? '+' : '') + mom + '%';
    deltaEl.className = 'a-delta ' + (mom >= 0 ? 'up' : 'down');
    $('#a-peak').hidden = !isPeak;
    $('#a-rate').textContent = occ + '%';
    $('.a-ring').style.setProperty('--fill', occ + '%');

    const minT = Math.min(...months.map(d => d.total)) * 0.94;
    const span = Math.max(1, maxTotal - minT);
    const points = months.map((d, i) => [4 + i * 10.5, 30 - ((d.total - minT) / span) * 24]);
    const path = 'M' + points.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
    const [x, y] = points[cursor];
    const circles = points.map((p, i) =>
      '<circle class="a-pt" data-m-idx="' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === cursor ? '3.5' : '2.2') + '" fill="' + (i === cursor ? 'currentColor' : 'transparent') + '" stroke="' + (i === cursor ? 'var(--paper,var(--page))' : 'none') + '" stroke-width="1.3"><title>' + months[i].m + '</title></circle>'
    ).join('');
    $('#a-spark').innerHTML =
      '<defs><linearGradient id="a-shade" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + path + ' V34 H4Z" fill="url(#a-shade)"/>' +
      '<path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      circles +
      '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.4" stroke="var(--page)" stroke-width="1.4" fill="currentColor" pointer-events="none"/>';

    const dots = $('#a-dots');
    if (dots) {
      dots.innerHTML = months.map((d, i) =>
        '<button type="button" class="a-dot-btn" role="tab" data-m-idx="' + i + '" aria-selected="' + (i === cursor) + '" aria-label="' + d.m + '"></button>'
      ).join('');
    }

    const summary = label + t(', total revenue ', ' รายได้รวม ') + m.total.toLocaleString('en') + t(' baht, occupancy ', ' บาท อัตราเข้าพัก ') + occ + '%, RevPAR ฿' + revpar.toLocaleString('en');
    $('#a-summary').textContent = summary;
    $('.a-rev').title = summary;
  }

  function renderJobs() {
    const prevOpen = items('#a-jobs details').map(el => el.open);
    const hasPrev = prevOpen.length === jobs.length;
    $('#a-jobs').innerHTML = jobs.map((j, i) => {
      const match = activeSkill === 'all' || j.skills.includes(activeSkill);
      const isOpen = activeSkill !== 'all' ? match : (hasPrev ? prevOpen[i] : i < 2);
      const cls = activeSkill === 'all' ? '' : (match ? 'is-match' : 'is-dim');
      return '<details class="' + cls + '" ' + (isOpen ? 'open' : '') + '>' +
        '<summary><strong>' + j.co + '</strong><span>' + j.role + '</span><small>' + t(j.start + ' – ' + j.end, j.startTh + ' – ' + j.endTh) + '</small>' + svg('plus') + '</summary>' +
        '<div class="a-job-body">' +
          '<div class="a-impact-pill">' + t(j.impactEn, j.impactTh) + '</div>' +
          '<p>' + t(j.en, j.th) + '</p>' +
          '<div class="a-chips">' + j.tags.map(tag => '<span>' + tag + '</span>').join('') + '</div>' +
        '</div></details>';
    }).join('');
    updateExpandBtn();
  }

  function updateExpandBtn() {
    const allOpen = items('#a-jobs details').every(d => d.open);
    const btn = $('#a-expand-all span');
    if (btn) btn.textContent = allOpen ? t('Collapse all', 'ย่อทั้งหมด') : t('Expand all', 'เปิดดูทั้งหมด');
  }

  function renderBrief() {
    const list = $('#a-brief-list');
    if (!list) return;
    const rows = (briefData[briefRole] || briefData.da)[thai ? 'th' : 'en'];
    list.innerHTML = rows.map(r => '<li>' + r + '</li>').join('');
    items('.a-brief-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.role === briefRole)));
  }

  function render() {
    html.lang = t('en', 'th');
    html.classList.toggle('th', thai);
    html.dataset.theme = dark ? 'dark' : 'light';
    document.title = t('Sarach Sriklab — Data Analyst & Analytics Engineer', 'สารัช ศรีกลับ — Data Analyst & Analytics Engineer');
    $('meta[name=theme-color]').content = dark ? '#101222' : '#ffffff';

    strings.forEach(([el, en, th]) => { el.textContent = t(en, th); });
    $('#a-lang span').textContent = t('TH', 'EN');
    $('#a-lang').setAttribute('aria-label', t('เปลี่ยนเป็นภาษาไทย', 'Switch to English'));
    $('#a-theme').innerHTML = svg(dark ? 'sun' : 'moon');
    $('#a-theme').setAttribute('aria-label', dark ? t('Light mode', 'โหมดสว่าง') : t('Dark mode', 'โหมดมืด'));
    $('#a-menu').setAttribute('aria-label', t('Menu', 'เมนู'));
    $('#a-prev').setAttribute('aria-label', t('Previous month', 'เดือนก่อนหน้า'));
    $('#a-next').setAttribute('aria-label', t('Next month', 'เดือนถัดไป'));
    $('#a-play').setAttribute('aria-label', playTimer ? t('Pause months', 'หยุดเล่นอัตโนมัติ') : t('Play months', 'เล่นไทม์ไลน์อัตโนมัติ'));
    $('#a-close').setAttribute('aria-label', t('Close dashboard', 'ปิดแดชบอร์ด'));

    const statusCopy = {
      hiring: t('Open to Senior DA / Analytics Eng · Bangkok Hybrid', 'เปิดรับงาน Senior DA / Analytics Eng · กรุงเทพฯ ไฮบริด'),
      client: t('SME Dashboards & AI · Online / On-site Bangkok', 'รับทำแดชบอร์ด & ผู้ช่วย AI · ออนไลน์ / เข้าพบหน้างาน'),
      learner: t('NorthBear · 100% Free Interactive Learning', 'NorthBear · เรียนฟรีออนไลน์ ไม่ต้องลงโปรแกรม')
    }[mode];
    $('#a-status-text').textContent = statusCopy;

    const content = {
      hiring: [
        t('Data Analyst &', 'ผมสร้างระบบข้อมูล'), t('Analytics Engineer.', 'ที่ทั้งองค์กรใช้ร่วมกัน'),
        t('I build data models and dashboards that teams can trust. At Minor Hotels, I brought reporting for 530+ properties into one view.', 'ผมเชื่อมตัวเลขข้ามแผนกให้ตรงกัน ออกแบบคลังข้อมูลที่ตรวจสอบได้ และส่งมอบรายงาน BI ที่ผู้บริหารใช้ตัดสินใจได้จริง จากประสบการณ์โรงแรม 530+ แห่ง อสังหาฯ ค้าปลีก และโลจิสติกส์'),
        t('Explore my work', 'ดูผลงานเด่น'), '#work', t('Download CV', 'ดาวน์โหลด CV (PDF)'), 'images/sarach-sriklab-resume.pdf'
      ],
      client: [
        t('Your business,', 'เปลี่ยน Excel วุ่นวาย'), t('in one view.', 'เป็นกำไรใน 15 วิ'),
        t('I bring sales, costs and booking data into one dashboard. Try the hotel demo to see how much each booking channel costs.', 'เลิกเสียเวลาเช้าวันจันทร์เถียงว่ายอดขายกับบัญชีไม่ตรงกัน ผมช่วยจัดระเบียบไฟล์เดิม สร้างแดชบอร์ดเช็กกำไรรายสาขาบนมือถือ และติดผู้ช่วย AI สรุปยอดให้ทุกเช้า'),
        t('Estimate (15s)', 'ประเมินราคา (15 วิ)'), 'services.html#estimator', t('Hotel demo', 'ดูเคสโรงแรม 30 ห้อง'), '#story'
      ],
      learner: [
        t('Learn SQL with', 'เรียน SQL, BI และ AI'), t('hotel data.', 'จากข้อมูลจริง — ฟรี'),
        t('Start with a free SQL lesson, then explore a sample hotel dashboard. Follow the numbers from room nights to revenue.', 'ไม่ต้องนั่งท่องทฤษฎีแห้งๆ ลองฝึกเขียน SQL จับผิดกับดักที่ออกสอบจริง เล่น 4 เกมใน Playground และสำรวจแดชบอร์ดโรงแรมจริงได้ฟรีในเบราว์เซอร์'),
        t('Free SQL Lesson 1', 'เริ่มเรียน SQL ฟรี'), 'courses/course-sql-lesson.html', t('4-Game Playground', 'Playground 4 เกม'), 'playground.html'
      ]
    }[mode];
    const [first, second, lead, a, href, b, href2] = content;
    $('#a-first').textContent = first;
    $('#a-second').textContent = second;
    $('h1').lang = html.lang;
    $('#a-lead').textContent = lead;
    $('#a-primary').innerHTML = '<span>' + a + '</span>' + svg(href === '#work' ? 'down' : 'ne');
    $('#a-primary').href = href;
    $('#a-secondary').innerHTML = svg(mode === 'hiring' ? 'download' : 'chart') + '<span>' + b + '</span>';
    $('#a-secondary').href = href2;
    $('#a-secondary').toggleAttribute('download', mode === 'hiring');

    // Mode-adaptive rows in #work & milestone emphasis
    items('.a-mode-row').forEach(row => { row.hidden = row.dataset.forMode !== mode; });
    items('#a-numbers > div').forEach(el => { el.classList.toggle('is-emph', el.dataset.emph === mode); });

    // Footer mode-adaptive headline & CTA
    const fHead = {
      hiring: t("Let's build the data model your whole team can trust.", 'มาสร้างระบบข้อมูลที่ทั้งทีมเชื่อถือและใช้ตัดสินใจร่วมกันได้'),
      client: t('Ready for clear daily profit & sales numbers?', 'พร้อมเปลี่ยนไฟล์ Excel วุ่นวาย ให้เป็นตัวเลขกำไรที่ชัดทุกเช้าหรือยัง?'),
      learner: t('Start learning SQL, BI, and AI on real data — free.', 'เริ่มฝึก SQL, Dashboard และการทำงานคู่กับ AI บนข้อมูลจริง — ฟรี')
    }[mode];
    $('#a-footer-h2').textContent = fHead;
    const fCta = $('#a-footer-cta');
    if (mode === 'client') {
      fCta.href = 'services.html#estimator';
      fCta.removeAttribute('download');
      fCta.innerHTML = svg('spark') + '<span>' + t('15s Scope Estimator', 'ประเมินราคา (15 วิ)') + '</span>';
    } else if (mode === 'learner') {
      fCta.href = 'courses/course-sql-lesson.html';
      fCta.removeAttribute('download');
      fCta.innerHTML = svg('book') + '<span>' + t('Start Free SQL Lesson 1', 'เริ่มเรียน SQL ฟรี') + '</span>';
    } else {
      fCta.href = 'images/sarach-sriklab-resume.pdf';
      fCta.setAttribute('download', '');
      fCta.innerHTML = svg('download') + '<span>' + t('Download CV (PDF)', 'ดาวน์โหลด CV (PDF)') + '</span>';
    }

    items('[data-mode]').forEach(link => {
      link.setAttribute('aria-current', mode === link.dataset.mode ? 'page' : 'false');
      link.href = '?for=' + link.dataset.mode + '&lang=' + html.lang + '&theme=' + html.dataset.theme;
    });
    items('a[href*=".html"]:not([data-mode])').forEach(link => {
      try {
        const url = new URL(link.href);
        url.searchParams.set('lang', html.lang);
        link.href = url.href;
      } catch (e) {}
    });

    const isDashOpen = !$('#story').hidden;
    const openLbl = $('#a-open-label');
    if (openLbl) openLbl.textContent = isDashOpen ? t('Hide demo', 'ซ่อนแดชบอร์ด') : t('Open demo', 'เปิดแดชบอร์ด');

    renderJobs();
    renderBrief();
    drawMonth();
  }

  function saveState() {
    saveStore('nb-audience', mode);
    saveStore('nb-lang', html.lang);
    saveStore('nb-theme', html.dataset.theme);
    const url = new URL(location.href);
    url.searchParams.set('for', mode);
    url.searchParams.set('lang', html.lang);
    url.searchParams.set('theme', html.dataset.theme);
    history.replaceState(null, '', url);
  }

  function menu(show) {
    $('#a-menu').setAttribute('aria-expanded', String(show));
    $('#a-menu').innerHTML = svg(show ? 'x' : 'menu');
    $('#a-links').classList.toggle('is-open', show);
  }

  function dashboard(show) {
    $('#story').hidden = !show;
    $('#a-open').setAttribute('aria-expanded', String(show));
    const openLbl = $('#a-open-label');
    if (openLbl) openLbl.textContent = show ? t('Hide demo', 'ซ่อนแดชบอร์ด') : t('Open demo', 'เปิดแดชบอร์ด');
  }

  function closeDashboard() {
    $('#hbi-play-btn:not(.ghost)')?.click();
    dashboard(false);
    history.replaceState(null, '', '#work');
    $('#a-open').focus({ preventScroll: true });
    $('#work').scrollIntoView();
  }

  function togglePlay() {
    const btn = $('#a-play');
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
      btn.classList.remove('is-playing');
      btn.innerHTML = svg('play');
      btn.setAttribute('aria-label', t('Play months', 'เล่นไทม์ไลน์อัตโนมัติ'));
    } else {
      btn.classList.add('is-playing');
      btn.innerHTML = svg('pause');
      btn.setAttribute('aria-label', t('Pause months', 'หยุดเล่นอัตโนมัติ'));
      playTimer = setInterval(() => { cursor = (cursor + 1) % months.length; drawMonth(); }, 1800);
    }
  }

  function openBrief() {
    renderBrief();
    $('#a-brief').hidden = false;
    $('#a-brief-close').focus();
  }
  function closeBrief() {
    $('#a-brief').hidden = true;
    $('#a-open-brief')?.focus();
  }

  // Scroll progress & sticky header shadow
  function onScroll() {
    const y = window.scrollY || 0;
    $('#a-header')?.classList.toggle('is-scrolled', y > 10);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const bar = $('#a-progress-bar');
    if (bar) bar.style.width = Math.min(100, (y / max) * 100).toFixed(1) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Lightweight scroll reveal
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.remove('is-pre'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    items('.a-reveal').forEach(el => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
        el.classList.add('is-pre');
        io.observe(el);
      }
    });
  }

  // Event listeners
  $('#a-menu').onclick = () => menu(!$('#a-links').classList.contains('is-open'));
  $('#a-close').onclick = closeDashboard;
  $('#a-play').onclick = togglePlay;
  $('#a-next').onclick = () => { if (playTimer) togglePlay(); cursor = (cursor + 1) % months.length; drawMonth(); };
  $('#a-prev').onclick = () => { if (playTimer) togglePlay(); cursor = (cursor + months.length - 1) % months.length; drawMonth(); };
  $('#a-open-brief').onclick = openBrief;
  $('#a-brief-close').onclick = closeBrief;
  $('#a-brief').addEventListener('click', e => { if (e.target === $('#a-brief')) closeBrief(); });

  $('#a-copy-pitch').onclick = () => {
    const pitch = t(
      'Sarach Sriklab (Aou) — Data Analyst & Analytics Engineer (5 yrs). Unified 530+ hotels on BigQuery/Power BI (30% faster) at Minor Hotels & 5 units on dbt/Redshift at Juzmatch. Portfolio: https://sarach-analytics.github.io/sarach-portfolio-website/',
      'สารัช ศรีกลับ (อู๋) — Data Analyst & Analytics Engineer (5 ปี) รวมรายงานโรงแรม 530+ แห่งบน BigQuery/Power BI (เร็วขึ้น 30%) ที่ Minor Hotels และวางโมเดลกลาง dbt/Redshift 5 แผนกที่ Juzmatch · พอร์ต: https://sarach-analytics.github.io/sarach-portfolio-website/'
    );
    copyText(pitch, t('Copied 3-line pitch', 'คัดลอกสรุป 3 บรรทัดแล้ว'));
  };

  $('#a-expand-all').onclick = () => {
    const dets = items('#a-jobs details');
    const shouldOpen = !dets.every(d => d.open);
    dets.forEach(d => { d.open = shouldOpen; });
    updateExpandBtn();
  };

  $('#a-stack-bar').addEventListener('click', e => {
    const btn = e.target.closest('[data-skill]');
    if (!btn) return;
    activeSkill = activeSkill === btn.dataset.skill && activeSkill !== 'all' ? 'all' : btn.dataset.skill;
    items('#a-stack-bar [data-skill]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.skill === activeSkill)));
    renderJobs();
  });

  $('#a-jobs').addEventListener('toggle', updateExpandBtn, true);

  $('.a-brief-tabs').addEventListener('click', e => {
    const btn = e.target.closest('[data-role]');
    if (!btn) return;
    briefRole = btn.dataset.role;
    renderBrief();
  });

  document.addEventListener('click', e => {
    const copyBtn = e.target.closest('[data-copy-email]');
    if (copyBtn) {
      copyText('sarach.srik@gmail.com', t('Copied sarach.srik@gmail.com', 'คัดลอกอีเมล sarach.srik@gmail.com แล้ว'));
      return;
    }
    const mIdx = e.target.closest('[data-m-idx]');
    if (mIdx) {
      if (playTimer) togglePlay();
      cursor = Number(mIdx.dataset.mIdx);
      drawMonth();
      return;
    }
    if (!e.composedPath().includes($('#a-menu')) && $('#a-links').classList.contains('is-open')) menu(false);
    const link = e.target.closest('a');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.dataset.mode) {
      e.preventDefault();
      mode = link.dataset.mode;
      const copyEl = $('#a-copy');
      copyEl.classList.add('is-swapping');
      setTimeout(() => {
        render();
        copyEl.classList.remove('is-swapping');
      }, 90);
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      saveState();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.getAttribute('href') === '#story') {
      if (link.id === 'a-open' && !$('#story').hidden) {
        e.preventDefault();
        closeDashboard();
      } else {
        dashboard(true);
        if (link.classList.contains('a-demo')) {
          $('#hotel-bi-app [data-view="overview"]')?.click();
          $('#hbi-clear-filter')?.click();
          $('#hotel-bi-app [data-season="all"]')?.click();
          $('#hotel-bi-app [data-month="' + months[cursor].m + '"]')?.dispatchEvent(new MouseEvent('click'));
        }
      }
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('#a-brief').hidden) { closeBrief(); return; }
      if ($('#a-links').classList.contains('is-open')) { menu(false); $('#a-menu').focus(); return; }
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' && $('.a-figure').contains(document.activeElement)) {
      if (playTimer) togglePlay();
      cursor = (cursor + 1) % months.length;
      drawMonth();
    } else if (e.key === 'ArrowLeft' && $('.a-figure').contains(document.activeElement)) {
      if (playTimer) togglePlay();
      cursor = (cursor + months.length - 1) % months.length;
      drawMonth();
    } else if (e.key === 'l' || e.key === 'L') {
      thai = !thai; render(); saveState(); document.dispatchEvent(new Event('nb:lang'));
      toast(thai ? 'สลับเป็นภาษาไทย' : 'Switched to English');
    } else if (e.key === 'd' || e.key === 'D') {
      dark = !dark; render(); saveState(); document.dispatchEvent(new Event('nb:theme'));
      toast(dark ? t('Dark mode', 'โหมดมืด') : t('Light mode', 'โหมดสว่าง'));
    } else if (e.key === 'r' || e.key === 'R') {
      if ($('#a-brief').hidden) openBrief(); else closeBrief();
    }
  });

  window.addEventListener('hashchange', () => {
    if (location.hash === '#story') { dashboard(true); $('#story').scrollIntoView(); }
  });
  $('#a-theme').onclick = () => { dark = !dark; render(); saveState(); document.dispatchEvent(new Event('nb:theme')); };
  $('#a-lang').onclick = () => { thai = !thai; render(); saveState(); document.dispatchEvent(new Event('nb:lang')); };

  render();
  dashboard(location.hash === '#story');
})();
