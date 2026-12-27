/* Site shell: header, footer, TH/EN, line icons, North Stars, contact forms. */
(function () {
  'use strict';

  var FORM_URL = 'https://script.google.com/macros/s/AKfycbxlSIEmI4CZ3hd9-LlyZBTOeCrcJtVNZu82CGeODS5xlYWHJP-op5aEYOoYL5H-Qn1S/exec';
  var EMAIL = 'sarach.srik@gmail.com';
  var GA_ID = 'G-5RNLTE0WPS'; // GA4 Measurement ID (G-XXXXXXXXXX). Empty = analytics off.

  /* ---------- storage that never throws ---------- */
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: fine */ }
  }

  /* ---------- icons (Lucide-style line icons) ---------- */
  var P = {
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || '') + '</svg>';
  }
  function paintIcons(root) {
    (root || document).querySelectorAll('i[data-i]').forEach(function (el) {
      el.outerHTML = icon(el.getAttribute('data-i'), el.className);
    });
  }

  /* Abstract NorthBear Profile + Polaris North Star (Concept B) */
  function markSvg(id) {
    var gid = 'nb-mark-' + (id || 'h');
    var sid = 'nb-shade-' + (id || 'h');
    var cid = 'nb-clip-' + (id || 'h');
    return '<svg class="nb-brand-mark" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + gid + '" x1="10%" y1="6%" x2="92%" y2="96%">' +
          '<stop offset="0%" stop-color="#5B4AE4"/><stop offset="52%" stop-color="#6950F0"/><stop offset="100%" stop-color="#7B56F5"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + sid + '" x1="25%" y1="45%" x2="72%" y2="96%">' +
          '<stop offset="0%" stop-color="#D7D0FF"/><stop offset="100%" stop-color="#B9AEFA"/>' +
        '</linearGradient>' +
        '<clipPath id="' + cid + '"><rect x="2" y="2" width="60" height="60" rx="16"/></clipPath>' +
      '</defs>' +
      '<rect x="2" y="2" width="60" height="60" rx="16" fill="url(#' + gid + ')"/>' +
      '<rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.5"/>' +
      '<g clip-path="url(#' + cid + ')">' +
        '<path d="M47.5 10.2 C48.0 15.0 49.0 16.0 53.8 16.5 C49.0 17.0 48.0 18.0 47.5 22.8 C47.0 18.0 46.0 17.0 41.2 16.5 C46.0 16.0 47.0 15.0 47.5 10.2 Z" fill="#FFFFFF"/>' +
        '<path d="M-2 64 L-2 41.5 C3.5 34.5 10.5 30.2 17.2 28.4 C16.8 25.4 18.6 23.0 21.6 23.2 C23.5 23.3 24.8 24.4 25.4 25.8 C28.8 25.4 32.5 26.2 35.8 27.6 C39.2 29.0 42.4 29.2 44.5 29.8 C46.4 30.4 47.0 32.0 46.2 33.8 C45.3 36.0 43.0 38.4 39.2 40.0 C34.2 42.1 29.6 45.2 26.8 50.4 C24.9 54.0 23.9 58.6 23.6 64 Z" fill="#FFFFFF"/>' +
        '<path d="M12.5 64 C13.6 54.5 18.2 46.5 26.2 42.2 C31.5 39.4 36.2 38.4 39.8 39.6 C34.6 42.0 29.8 45.2 26.8 50.4 C24.9 54.0 23.9 58.6 23.6 64 Z" fill="url(#' + sid + ')"/>' +
        '<path d="M27.8 64 C28.2 58.2 29.9 53.0 32.8 49.2 C34.5 53.8 37.8 58.8 42.2 64 Z" fill="#FFFFFF"/>' +
        '<circle cx="35.6" cy="30.6" r="1.45" fill="#5B4AE4"/>' +
      '</g>' +
    '</svg>';
  }

  /* ---------- language ---------- */
  function lang() { return document.documentElement.classList.contains('th') ? 'th' : 'en'; }
  function applyLang(l) {
    var root = document.documentElement;
    root.classList.toggle('th', l === 'th');
    root.setAttribute('lang', l);
    document.querySelectorAll('[data-ph-en]').forEach(function (el) {
      el.setAttribute('placeholder', el.getAttribute('data-ph-' + l) || el.getAttribute('data-ph-en'));
    });
    document.querySelectorAll('option[data-en]').forEach(function (el) {
      el.textContent = el.getAttribute('data-' + l) || el.getAttribute('data-en');
    });
    var t = document.querySelector('meta[name="title-' + l + '"]');
    if (t) document.title = t.content;
    document.querySelectorAll('.lang-btn .lang-label').forEach(function (b) { b.textContent = l === 'th' ? 'EN' : 'TH'; });
    document.dispatchEvent(new CustomEvent('nb:lang', { detail: l }));
  }
  /* ---------- theme: dark (graphite + mint) or light (cloud + cobalt) ---------- */
  function theme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function applyTheme(th) {
    document.documentElement.setAttribute('data-theme', th);
    document.querySelectorAll('.theme-btn').forEach(function (b) { b.setAttribute('aria-pressed', th === 'light'); });
    document.dispatchEvent(new CustomEvent('nb:theme', { detail: th }));
  }
  function t(en, th) { return lang() === 'th' ? th : en; }

  /* ---------- North Stars (collectibles) ---------- */
  var STARS = [
    { id: 'story', en: 'Read the data story to the end', th: 'อ่าน data story จนจบ', href: 'index.html#story' },
    { id: 'slider', en: 'Make the decision with the slider', th: 'ลองตัดสินใจด้วยแถบเลื่อน', href: 'index.html#decide' },
    { id: 'echo', en: 'Ask Echo a question', th: 'ถามคำถาม Echo', href: 'playground.html#echo' },
    { id: 'chart', en: 'Finish Spot the misleading chart', th: 'เล่นเกมจับผิดกราฟจนจบ', href: 'playground.html#spot' },
    { id: 'metric', en: 'Finish Pick the metric', th: 'เล่นเกมเลือก metric จนจบ', href: 'playground.html#metric' },
    { id: 'health', en: 'Run the data health check', th: 'ตรวจสุขภาพข้อมูลของคุณ', href: 'playground.html#health' }
  ];
  function got() { return load('nb-stars', []); }
  function renderStars() {
    var have = got();
    document.querySelectorAll('.star-count .n').forEach(function (n) { n.textContent = have.length + '/' + STARS.length; });
    var list = document.getElementById('stars-list');
    if (list) {
      list.innerHTML = STARS.map(function (s) {
        var ok = have.indexOf(s.id) > -1;
        return '<li class="' + (ok ? 'got' : '') + '">' + icon('star') + '<a href="' + s.href + '"><span class="en">' + s.en + '</span><span class="th">' + s.th + '</span></a></li>';
      }).join('');
    }
    document.querySelectorAll('[data-star]').forEach(function (el) {
      el.classList.toggle('got', have.indexOf(el.getAttribute('data-star')) > -1);
    });
  }
  function earn(id) {
    var have = got();
    if (have.indexOf(id) > -1) return false;
    have.push(id);
    save('nb-stars', have);
    renderStars();
    document.querySelectorAll('.star-count').forEach(function (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
    if (!document.querySelector('[data-star]')) return true;   // the counter is gone: only the Playground badges announce a star
    var s = STARS.filter(function (x) { return x.id === id; })[0];
    if (have.length === STARS.length) {
      toast(t('All 6 North Stars found. You know how I work now.', 'เก็บครบ 6 ดวงแล้ว ตอนนี้คุณรู้แล้วว่าผมทำงานยังไง'));
    } else {
      toast(t('North Star found', 'เจอ North Star แล้ว') + ': ' + t(s.en, s.th));
    }
    return true;
  }

  var toastTimer;
  function toast(text) {
    var el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = icon('star') + '<span></span>';
    el.querySelector('span').textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3600);
  }

  /* ---------- header + footer ---------- */
  var NAV = [
    ['work', 'projects.html', 'Work', 'ผลงาน'],
    ['volve', 'volve-analytics.html', 'Oil & Gas Lab', 'แล็บ Oil & Gas'],
    ['play', 'playground.html', 'Playground', 'ลองเล่น'],
    ['learn', 'courses.html', 'Learn', 'คอร์สฟรี'],
    ['hire', 'services.html', 'Services', 'บริการ SME'],
    ['about', 'about.html', 'About', 'เกี่ยวกับผม']
  ];
  function header(page) {
    var links = NAV.map(function (n) {
      return '<a href="' + n[1] + '"' + (n[0] === page ? ' aria-current="page"' : '') + '><span class="en">' + n[2] + '</span><span class="th">' + n[3] + '</span></a>';
    }).join('');
    return '<a class="skip" href="#main">Skip to content</a>' +
      '<header class="site-header"><div class="wrap header-in">' +
      '<a class="wordmark" href="index.html" aria-label="Sarach Sriklab, home">' + markSvg('h') + '<span>Sarach Sriklab</span></a>' +
      '<nav class="nav" id="site-nav" aria-label="Main">' + links + '</nav>' +
      '<div class="header-tools">' +
      '<button class="pill-btn lang-btn" type="button" aria-label="Switch language / เปลี่ยนภาษา">' + icon('globe') + '<span class="lang-label">TH</span></button>' +
      '<button class="pill-btn theme-btn" type="button" aria-label="Switch light or dark / สลับโหมดสว่างหรือมืด">' + icon('sun', 'icon-sun') + icon('moon', 'icon-moon') + '</button>' +
      '<a class="ux-talk-btn" href="services.html#start"><span class="en">Let\'s talk</span><span class="th">ทักคุยกัน</span>' + icon('external') + '</a>' +
      '<button class="pill-btn menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">' + icon('menu') + '<span class="sr-only">Menu</span></button>' +
      '</div></div>' +
      '</header>';
  }
  function footer() {
    var links = NAV.map(function (n) { return '<li><a href="' + n[1] + '"><span class="en">' + n[2] + '</span><span class="th">' + n[3] + '</span></a></li>'; }).join('') +
      '<li><a href="blog.html"><span class="en">Writing</span><span class="th">บทความ</span></a></li>';
    return '<footer class="site-footer"><div class="wrap">' +
      '<div class="footer-cta" data-only-lens="hiring"><h2><span class="en">Let\'s build the data model your whole team can trust.</span><span class="th">มาสร้างระบบข้อมูลที่ทั้งทีมเชื่อถือและใช้ตัดสินใจร่วมกันได้</span></h2>' +
      '<div class="btn-row"><a class="btn" href="images/sarach-sriklab-resume.pdf" target="_blank" rel="noopener"><span class="en">Download CV (PDF)</span><span class="th">ดาวน์โหลด CV (PDF)</span></a>' +
      '<a class="btn ghost" href="services.html#start"><span class="en">Discuss a business project</span><span class="th">ปรึกษาโปรเจกต์ธุรกิจ</span></a></div></div>' +
      '<div class="footer-cta" data-only-lens="client" hidden><h2><span class="en">Ready to get clear daily profit &amp; sales numbers without spreadsheet chaos?</span><span class="th">พร้อมเปลี่ยนไฟล์ Excel ที่วุ่นวาย ให้เป็นตัวเลขกำไร-ยอดขายที่ชัดทุกเช้าแล้วหรือยัง?</span></h2>' +
      '<div class="btn-row"><a class="btn" href="services.html#estimator"><span class="en">Estimate scope &amp; price (15s)</span><span class="th">ประเมินราคาคงที่ (15 วิ)</span></a>' +
      '<a class="btn ghost" href="tel:+66625469797"><span class="en">Call +66-62546-9797</span><span class="th">โทรคุย 15 นาที · 062-546-9797</span></a></div></div>' +
      '<div class="footer-cta" data-only-lens="learner" hidden><h2><span class="en">Start learning SQL, BI, and AI workflows on real data — free.</span><span class="th">เริ่มฝึก SQL, Dashboard และการทำงานคู่กับ AI บนข้อมูลจริง — ฟรี</span></h2>' +
      '<div class="btn-row"><a class="btn" href="courses/course-sql-lesson.html"><span class="en">Start Free SQL Lesson 1</span><span class="th">เริ่มเรียน SQL บทที่ 1 ฟรี</span></a>' +
      '<a class="btn ghost" href="playground.html"><span class="en">Open 4-Game Playground</span><span class="th">เปิด Playground ลองเล่น 4 เกม</span></a></div></div>' +
      '<div class="footer-grid">' +
      '<div><a class="wordmark" href="index.html">' + markSvg('f') + '<span>Sarach Sriklab</span></a>' +
      '<p class="muted small" data-only-lens="hiring" style="margin-top:12px;max-width:42ch"><span class="en">Data Analyst &amp; Analytics Engineer working alongside AI. 2+ yrs Google BigQuery &amp; GCP, Power BI Centralization (530+ hotels), dbt &amp; Star Schema. Founder of NorthBear.</span><span class="th">Data Analyst &amp; Analytics Engineer ที่ทำงานคู่กับ AI มีประสบการณ์ Google BigQuery/GCP 2+ ปี, Power BI 530+ โรงแรม, dbt และ Star Schema ผู้ก่อตั้ง NorthBear</span></p>' +
      '<p class="muted small" data-only-lens="client" hidden style="margin-top:12px;max-width:42ch"><span class="en">Helping SME owners clean messy spreadsheets, unify sales &amp; accounting numbers, and launch clear dashboards &amp; AI morning recaps. Experience across 530+ hotels.</span><span class="th">ช่วยเจ้าของธุรกิจจัดระเบียบไฟล์ Excel รวมยอดขาย-บัญชีให้ตรงกัน ทำแดชบอร์ดดูง่ายบนมือถือ และติดผู้ช่วย AI สรุปยอดทุกเช้า จากประสบการณ์วางระบบโรงแรม 530+ แห่ง</span></p>' +
      '<p class="muted small" data-only-lens="learner" hidden style="margin-top:12px;max-width:42ch"><span class="en">Founder of NorthBear — free hands-on SQL, BI, and AI analytics learning built on realistic business datasets.</span><span class="th">ผู้ก่อตั้ง NorthBear — แหล่งเรียนฟรี SQL, Dashboard และวิธีทำงานคู่กับ AI จากชุดข้อมูลธุรกิจจำลองที่เหมือนงานจริง</span></p>' +
      '<div class="social"><a href="https://github.com/sarach-analytics" aria-label="GitHub">' + icon('github') + '</a><a href="https://www.linkedin.com/in/sarach-sriklab-b1669715a/" aria-label="LinkedIn">' + icon('linkedin') + '</a><a href="https://medium.com/@srlk" aria-label="Medium">' + icon('pen') + '</a><a href="mailto:sarach.srik@gmail.com" aria-label="Email">' + icon('mail') + '</a></div></div>' +
      '<div><h2 class="h4"><span class="en">Site</span><span class="th">เมนู</span></h2><ul>' + links + '</ul></div>' +
      '<div><h2 class="h4"><span class="en">Get in touch</span><span class="th">ติดต่อ</span></h2><ul>' +
      '<li><a href="index.html#contact"><span class="en">Send a message</span><span class="th">ส่งข้อความ</span></a></li>' +
      '<li><a href="mailto:sarach.srik@gmail.com">sarach.srik@gmail.com</a></li>' +
      '<li><a href="tel:+66625469797">+66-62546-9797</a></li>' +
      '<li data-only-lens="hiring"><a href="images/sarach-sriklab-resume.pdf" target="_blank" rel="noopener"><span class="en">Download CV (PDF)</span><span class="th">ดาวน์โหลด CV (PDF)</span></a></li>' +
      '<li data-only-lens="client" hidden><a href="services.html#estimator"><span class="en">15s Scope Estimator</span><span class="th">ประเมินราคา (15 วิ)</span></a></li>' +
      '<li data-only-lens="learner" hidden><a href="courses/course-sql-lesson.html"><span class="en">Start Free SQL Course</span><span class="th">เริ่มเรียน SQL ฟรี</span></a></li></ul></div>' +
      '</div>' +
      '<div class="footer-base"><span>&copy; ' + new Date().getFullYear() + ' Sarach Sriklab' + (GA_ID ? ' &middot; <a href="#" data-consent-open><span class="en">Cookie settings</span><span class="th">ตั้งค่า cookie</span></a>' : '') + '</span><span><span class="en">Hotel charts use fictional Seaside Boutique Hotel data; Volve lab models Equinor Volve public field structure.</span><span class="th">กราฟโรงแรมใช้ข้อมูลสมมติ Seaside Boutique Hotel ส่วนแล็บ Volve จำลองจากโครงสร้างข้อมูลเปิด Equinor Volve</span></span></div>' +
      '</div></footer>';
  }

  /* ---------- analytics: GA4 with Consent Mode v2 ----------
     Nothing is stored until the visitor accepts. Before that (or after
     Decline) GA4 gets cookieless pings only. The choice lives in
     localStorage 'nb-consent' and can be changed from the footer. */
  function gtag() { window.dataLayer.push(arguments); }
  function track(name, params) {
    if (GA_ID && window.dataLayer) gtag('event', name, params || {});
  }
  function setConsent(granted) {
    save('nb-consent', granted ? 'granted' : 'denied');
    gtag('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' });
  }
  function consentBanner() {
    if (document.querySelector('.consent')) return;
    var el = document.createElement('div');
    el.className = 'consent';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Cookie choice');
    el.innerHTML = '<p><span class="en">I use Google Analytics to see which pages help people. Allow analytics cookies?</span>' +
      '<span class="th">ผมใช้ Google Analytics เพื่อดูว่าหน้าไหนมีประโยชน์กับคนอ่าน อนุญาตให้ใช้ cookie สำหรับวิเคราะห์ไหมครับ</span></p>' +
      '<div class="consent-btns"><button type="button" class="btn small ghost" data-consent="no"><span class="en">Decline</span><span class="th">ไม่อนุญาต</span></button>' +
      '<button type="button" class="btn small" data-consent="yes"><span class="en">Accept</span><span class="th">อนุญาต</span></button></div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (!b) return;
      setConsent(b.getAttribute('data-consent') === 'yes');
      el.remove();
    });
    document.body.appendChild(el);
  }
  function initAnalytics() {
    if (!GA_ID) return;
    window.dataLayer = window.dataLayer || [];
    var choice = load('nb-consent', null);
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      analytics_storage: choice === 'granted' ? 'granted' : 'denied'
    });
    gtag('js', new Date());
    gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    if (!choice) consentBanner();
    // Email clicks (outbound links and the CV PDF are tracked by enhanced measurement).
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="mailto:"]');
      if (a) track('email_click', { link_location: a.closest('footer') ? 'footer' : 'page' });
      if (e.target.closest('[data-consent-open]')) { e.preventDefault(); consentBanner(); applyLang(lang()); }
    });
  }

  /* ---------- forms (same Google Sheet as before) ---------- */
  function bindForm(form, opts) {
    opts = opts || {};
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form-msg');
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (msg) { msg.className = 'form-msg'; msg.textContent = t('Sending...', 'กำลังส่ง...'); }
      var data = new FormData(form);
      if (opts.extra) Object.keys(opts.extra).forEach(function (k) { if (!data.get(k)) data.set(k, opts.extra[k]); });
      fetch(FORM_URL, { method: 'POST', body: data })
        .then(function () {
          if (msg) { msg.className = 'form-msg ok'; msg.textContent = opts.ok ? t(opts.ok[0], opts.ok[1]) : t('Thanks. I reply within 24 hours on working days.', 'ขอบคุณครับ ผมจะตอบกลับภายใน 24 ชม. ในวันทำการ'); }
          track('generate_lead', { form_kind: form.getAttribute('data-nb-form') || 'contact', topic: data.get('ProjectType') || '' });
          form.reset(); applyLang(lang());
        })
        .catch(function () {
          if (msg) { msg.className = 'form-msg err'; msg.textContent = t('That did not send. Email me instead: ', 'ส่งไม่สำเร็จ ส่งอีเมลหาผมแทนได้ที่ ') + EMAIL; }
        })
        .then(function () { if (btn) btn.disabled = false; });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    var h = document.getElementById('nb-header');
    if (h) h.outerHTML = header(h.getAttribute('data-page'));
    var f = document.getElementById('nb-footer');
    if (f) f.outerHTML = footer();
    paintIcons();

    var hdr = document.querySelector('.site-header');
    function onScroll() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    document.querySelectorAll('.theme-btn').forEach(function (b) {
      b.addEventListener('click', function () { var th = theme() === 'dark' ? 'light' : 'dark'; save('nb-theme', th); applyTheme(th); });
    });
    if (window.matchMedia) {
      var mq = matchMedia('(prefers-color-scheme: light)');
      var follow = function () { if (!load('nb-theme', null)) applyTheme(mq.matches ? 'light' : 'dark'); };
      if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
    }
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { var l = lang() === 'th' ? 'en' : 'th'; save('nb-lang', l); applyLang(l); });
    });
    var menuBtn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
    if (menuBtn && nav) {
      function closeMenu() {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.innerHTML = icon('menu') + '<span class="sr-only">Menu</span>';
      }
      menuBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open);
        menuBtn.innerHTML = icon(open ? 'x' : 'menu') + '<span class="sr-only">Menu</span>';
      });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
      document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) closeMenu(); });
    }
    var starBtn = document.querySelector('.star-count'), pop = document.getElementById('stars-pop');
    if (starBtn && pop) {
      starBtn.addEventListener('click', function (e) { e.stopPropagation(); var open = pop.classList.toggle('open'); starBtn.setAttribute('aria-expanded', open); });
      document.addEventListener('click', function (e) { if (!pop.contains(e.target)) { pop.classList.remove('open'); starBtn.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { pop.classList.remove('open'); starBtn.setAttribute('aria-expanded', 'false'); } });
    }
    document.querySelectorAll('form[data-nb-form]').forEach(function (f) {
      var kind = f.getAttribute('data-nb-form');
      if (kind === 'waitlist') bindForm(f, { extra: { ProjectType: 'Blueprint waitlist', Timeline: 'Launch', Message: 'Notify me when the Blueprint launches.' }, ok: ['You are on the list. I will email you on launch day.', 'ลงชื่อแล้วครับ วันเปิดตัวผมจะส่งอีเมลไปบอก'] });
      else bindForm(f);
    });
    renderStars();
    initAnalytics();
    applyTheme(theme());
    var urlLang = null;
    try { urlLang = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    var savedLang = load('nb-lang', null);
    var browserTh = (navigator.language || '').toLowerCase().indexOf('th') === 0;
    var initLang = (urlLang === 'th' || urlLang === 'en') ? urlLang : (savedLang === 'th' || savedLang === 'en' ? savedLang : (browserTh ? 'th' : 'en'));
    applyLang(initLang);
    // Ensure UX100 stylesheet & engine are always loaded even on legacy subpages
    if (!document.querySelector('link[href*="ux100.css"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/nb/ux100.css'; document.head.appendChild(l);
    }
    if (!document.querySelector('link[href*="v7.css"]')) {
      var l7 = document.createElement('link'); l7.rel = 'stylesheet'; l7.href = 'assets/nb/v7.css'; document.head.appendChild(l7);
    }
    if (!window.UX100 && !document.querySelector('script[src*="ux100.js"]')) {
      var sc = document.createElement('script'); sc.src = 'assets/nb/ux100.js'; document.body.appendChild(sc);
    }
    if (!document.querySelector('script[src*="v7.js"]')) {
      var sc7 = document.createElement('script'); sc7.src = 'assets/nb/v7.js'; document.body.appendChild(sc7);
    }
    // The header is injected after the browser's own jump to #id, so jump again once the page is laid out.
    if (location.hash.length > 1) {
      window.addEventListener('load', function () {
        var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    }
  }

  window.NB = { theme: theme, icon: icon, paintIcons: paintIcons, earn: earn, toast: toast, lang: lang, t: t, load: load, save: save, EMAIL: EMAIL, track: track };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
