(() => {
  'use strict';

  const arabicNumber = new Intl.NumberFormat('ar-SA-u-nu-arab', {useGrouping: false});
  const fmt = n => arabicNumber.format(n);

  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  function action(label, onClick, secondary = false) {
    const button = node('button', 'rr-action' + (secondary ? ' rr-secondary' : ''), label);
    button.type = 'button';
    button.addEventListener('click', onClick);
    return button;
  }

  function symbol(value) {
    const icon = node('span', 'rr-symbol', value);
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  function brand(logo) {
    const wrap = node('div', 'rr-brand');
    if (logo) {
      const img = node('img', 'rr-logo');
      img.src = logo;
      img.alt = 'شعار ملتقى التعليم التفاعلي';
      wrap.append(img);
    }
    wrap.append(node('span', '', 'ملتقى التعليم التفاعلي'));
    return wrap;
  }

  function summarize(names, attempts) {
    const rows = new Map(names.map((name, order) => [name, {
      name, order, played: 0, first: 0, retry: 0, stars: 0, points: 0
    }]));
    for (const attempt of attempts) {
      const row = rows.get(attempt.name);
      if (!row) continue;
      const outcome = attempt.outcome || (attempt.correct ? 'first' : 'guided');
      row.played++;
      if (outcome === 'first') row.first++;
      if (outcome === 'retry') row.retry++;
      row.stars += attempt.stars ?? Number(outcome === 'first');
      row.points += attempt.points ?? ({first: 10, retry: 5, guided: 0}[outcome] || 0);
    }
    const sorted = [...rows.values()].sort((a, b) => b.points - a.points || a.order - b.order);
    sorted.forEach((row, i) => {
      row.rank = i && row.points === sorted[i - 1].points ? sorted[i - 1].rank : i + 1;
    });
    return sorted;
  }

  function statistic(label, value) {
    const item = node('div', 'rr-stat');
    item.append(node('strong', '', value), node('span', '', label));
    return item;
  }

  function titleArea(title, subtitle) {
    const div = node('div', 'rr-title');
    const heading = node('h2', '', title);
    heading.tabIndex = -1;
    div.append(heading, node('p', '', subtitle));
    return div;
  }

  const educator = 'أ/ فاطمة هزازي';
  const mathForum = 'ملتقى معلمي ومعلمات الرياضيات';
  const activeForum = 'ملتقى التعليم التفاعلي';

  function trophy() {
    const medallion = node('span', 'rr-medallion');
    medallion.setAttribute('aria-hidden', 'true');
    medallion.innerHTML = '<svg viewBox="0 0 88 88" focusable="false"><circle cx="44" cy="44" r="41" fill="#eaf3e8" stroke="#ba964e" stroke-width="1.3"/><circle cx="44" cy="44" r="36" fill="none" stroke="#6c9890" stroke-dasharray="2 4"/><g transform="translate(0 1)"><path d="M30 28h-8c0 12 5 18 15 18m21-18h8c0 12-5 18-15 18" fill="none" stroke="#ae7925" stroke-width="4"/><path d="M29 24h30c0 15-4 25-12 28v6l7 4v4H34v-4l7-4v-6c-8-3-12-13-12-28Z" fill="#f5c566" stroke="#9c721f" stroke-width="1.5"/><path d="m44 29 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z" fill="#fff8d9"/><path d="M24 69q5-4 10 0t10 0t10 0t10 0" fill="none" stroke="#479795" stroke-width="2" stroke-linecap="round"/></g></svg>';
    return medallion;
  }

  function makeCertificate(result, logo, completedAt) {
    const paper = node('section', 'rr-certificate rr-print');
    paper.setAttribute('aria-label', 'شهادة إنجاز ' + result.name);
    const frame = node('div', 'rr-cert-frame');
    const heading = node('div', 'rr-cert-heading');
    const starline = node('div', 'rr-starline');
    starline.append(symbol('✧'), symbol('★'), symbol('✧'));
    heading.append(trophy(), node('h2', '', 'شهادة إنجاز'), starline);

    const middle = node('div', 'rr-cert-middle');
    middle.append(node('p', 'rr-granted', 'تُمنح هذه الشهادة إلى'),
      node('bdi', 'rr-student', result.name),
      node('p', 'rr-achieved', 'لإتمام «سباق النجوم» والوصول إلى شاطئ الكنز في رحلة رياضيات الصف الثالث الابتدائي.'));
    const strip = node('div', 'rr-cert-stats');
    strip.append(statistic('النقاط', fmt(result.points)), statistic('النجوم', fmt(result.stars)),
      statistic('صحيحة من أول محاولة', fmt(result.first)), statistic('صحيحة بعد تلميح', fmt(result.retry)));
    middle.append(strip);
    const foot = node('div', 'rr-cert-foot');
    const author = node('div', '');
    author.append(node('span', '', 'إعداد'), node('strong', '', educator));
    const date = node('div', 'rr-date');
    const dateText = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Riyadh'
    }).format(completedAt ? new Date(completedAt) : new Date());
    date.append(node('span', '', 'تاريخ الإنجاز'), node('strong', '', dateText));
    foot.append(author, brand(logo), date);
    frame.append(heading, middle, foot, node('div', 'rr-cert-forums', mathForum + '  ·  ' + activeForum));
    paper.append(frame);
    return paper;
  }

  const tableLabels = ['الترتيب', 'الاسم', 'الأدوار', 'صحيحة من أول محاولة', 'صحيحة بعد تلميح', 'النجوم', 'النقاط'];

  function makeLeaderboard(rows, completed, total, logo) {
    const book = node('section', 'rr-book rr-print');
    const head = node('div', 'rr-book-head');
    const heading = node('div', '');
    heading.append(node('p', 'rr-report-course', 'سباق النجوم | رحلة إلى شاطئ الكنز'), node('h2', '', 'ترتيب المتسابقين'));
    head.append(heading, brand(logo));
    book.append(head);
    const tally = node('div', 'rr-tally');
    const points = rows.reduce((sum, row) => sum + row.points, 0);
    tally.append(statistic('المشاركون', fmt(rows.length)), statistic('الأسئلة المجابة', fmt(completed) + ' من ' + fmt(total)),
      statistic('نقاط الصف', fmt(points)));
    book.append(tally);
    const outer = node('div', 'rr-scroll');
    const table = node('table', 'rr-table');
    table.setAttribute('aria-label', 'نتائج المشاركين مرتبة حسب النقاط');
    const thead = node('thead', '');
    const headings = node('tr', '');
    for (const label of tableLabels) {
      const cell = node('th', '', label);
      cell.scope = 'col';
      headings.append(cell);
    }
    thead.append(headings);
    table.append(thead);
    const body = node('tbody', '');
    for (const row of rows) {
      const tr = node('tr', row.rank === 1 && row.points ? 'rr-leading' : '');
      const rank = node('td', '');
      rank.append(node('span', 'rr-rank', fmt(row.rank)));
      const name = node('th', 'rr-name');
      name.scope = 'row';
      name.append(node('bdi', '', row.name));
      tr.append(rank, name, node('td', '', fmt(row.played)), node('td', '', fmt(row.first)), node('td', '', fmt(row.retry)));
      const stars = node('td', 'rr-stars');
      stars.append(symbol('★'), document.createTextNode(' ' + fmt(row.stars)));
      tr.append(stars, node('td', 'rr-points', fmt(row.points)));
      body.append(tr);
    }
    table.append(body);
    outer.append(table);
    book.append(outer);
    const credits = node('div', 'rr-credits', [educator, mathForum, activeForum].join('  ·  '));
    book.append(credits);
    return book;
  }

  function csvCell(value) {
    let safe = String(value);
    if (/^[\t\r\n]/u.test(safe) || /^[\s\u200b-\u200f\u202a-\u202e\ufeff]*[=+@\-＝＋＠－]/u.test(safe)) safe = "'" + safe;
    return '"' + safe.replaceAll('"', '""') + '"';
  }

  function saveCSV(rows) {
    const values = [tableLabels, ...rows.map(row =>
      [row.rank, row.name, row.played, row.first, row.retry, row.stars, row.points]
    )];
    const csv = '\uFEFF' + values.map(row => row.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    const link = node('a', '');
    link.href = url;
    link.download = 'نتائج-رحلة-شاطئ-الكنز.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.renderResults = function renderResults({host, mode, names, attempts, total, restart, logo, completedAt}) {
    const solo = mode === 'solo';
    const rows = summarize(names, attempts);
    const completed = rows.reduce((sum, row) => sum + row.played, 0);
    const certified = solo && rows[0] && total > 0 && completed === total;
    const main = node('section', 'rr-results');
    main.dir = 'rtl';
    const title = solo ? (certified ? 'وصلت إلى شاطئ الكنز!' : 'نتيجة مشاركتك') : 'حصيلة رحلة الصف';
    const subtitle = solo ? (certified ? 'اطبع شهادتك بالاتجاه الأفقي، أو اختر «حفظ بصيغة PDF» من نافذة الطباعة.' : 'تُمنح شهادة الإنجاز عند إكمال أسئلة السباق.')
      : 'تمنح الإجابة الصحيحة من أول محاولة ١٠ نقاط ونجمة، وبعد التلميح ٥ نقاط. يتشارك أصحاب النقاط المتساوية الترتيب نفسه.';
    main.append(titleArea(title, subtitle));
    const paper = certified ? makeCertificate(rows[0], logo, completedAt) : makeLeaderboard(rows, completed, total, logo);
    main.append(paper);
    const actions = node('div', 'rr-actions');
    if (certified || !solo) actions.append(action(certified ? 'طباعة الشهادة' : 'طباعة التقرير', () => window.print()));
    if (!solo) actions.append(action('تحميل النتائج (CSV)', () => saveCSV(rows), true));
    actions.append(action('العودة إلى البداية', restart, true));
    main.append(actions);
    host.replaceChildren(main);
    main.querySelector('.rr-title h2').focus({preventScroll: true});
  };
})();
