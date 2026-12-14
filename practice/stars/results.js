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
    const rows = new Map(names.map((name, order) => [name, {name, order, played: 0, hits: 0}]));
    for (const attempt of attempts) {
      const row = rows.get(attempt.name);
      if (!row) continue;
      row.played++;
      if (attempt.correct === true) row.hits++;
    }
    const sorted = [...rows.values()].sort((a, b) => b.hits - a.hits || a.order - b.order);
    sorted.forEach((row, i) => {
      row.rank = i && row.hits === sorted[i - 1].hits ? sorted[i - 1].rank : i + 1;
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

  function makeCertificate(result, total, logo, completedAt) {
    const paper = node('section', 'rr-certificate rr-print');
    paper.setAttribute('aria-label', 'شهادة إنجاز ' + result.name);
    const frame = node('div', 'rr-cert-frame');
    const heading = node('div', 'rr-cert-heading');
    const starline = node('div', 'rr-starline');
    starline.append(symbol('✧'), symbol('★'), symbol('✧'));
    heading.append(brand(logo), node('h2', '', 'شهادة إنجاز'), starline);

    const middle = node('div', 'rr-cert-middle');
    middle.append(node('p', 'rr-granted', 'تُمنح هذه الشهادة إلى'),
      node('bdi', 'rr-student', result.name),
      node('p', 'rr-achieved', 'لإتمام جولة في «سباق النجوم» لمادة الرياضيات للصف الثالث الابتدائي.'));
    const strip = node('div', 'rr-cert-stats');
    strip.append(statistic('النقاط', fmt(result.hits * 10)), statistic('النجوم', fmt(result.hits)),
      statistic('الإجابات الصحيحة', fmt(result.hits) + ' من ' + fmt(total)));
    middle.append(strip);
    const foot = node('div', 'rr-cert-foot');
    const author = node('div', '');
    author.append(node('span', '', 'إعداد'), node('strong', '', educator));
    const date = node('div', 'rr-date');
    const dateText = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Riyadh'
    }).format(completedAt ? new Date(completedAt) : new Date());
    date.append(node('span', '', 'تاريخ الإنجاز'), node('strong', '', dateText));
    foot.append(author, date);
    frame.append(heading, middle, foot, node('div', 'rr-cert-forums', mathForum + '  ·  ' + activeForum));
    paper.append(frame);
    return paper;
  }

  const tableLabels = ['الترتيب', 'الاسم', 'الأدوار', 'الإجابات الصحيحة', 'النجوم', 'النقاط'];

  function makeLeaderboard(rows, completed, total, logo) {
    const book = node('section', 'rr-book rr-print');
    const head = node('div', 'rr-book-head');
    const heading = node('div', '');
    heading.append(node('p', 'rr-report-course', 'سباق النجوم · رياضيات الصف الثالث الابتدائي'), node('h2', '', 'ترتيب المتسابقين'));
    head.append(heading, brand(logo));
    book.append(head);
    const tally = node('div', 'rr-tally');
    const hits = rows.reduce((sum, row) => sum + row.hits, 0);
    tally.append(statistic('المشاركون', fmt(rows.length)), statistic('الأسئلة المجابة', fmt(completed) + ' من ' + fmt(total)),
      statistic('الإجابات الصحيحة', fmt(hits)));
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
      const tr = node('tr', row.rank === 1 && row.hits ? 'rr-leading' : '');
      const rank = node('td', '');
      rank.append(node('span', 'rr-rank', fmt(row.rank)));
      const name = node('th', 'rr-name');
      name.scope = 'row';
      name.append(node('bdi', '', row.name));
      tr.append(rank, name, node('td', '', fmt(row.played)), node('td', '', fmt(row.hits)));
      const stars = node('td', 'rr-stars');
      stars.append(symbol('★'), document.createTextNode(' ' + fmt(row.hits)));
      tr.append(stars, node('td', 'rr-points', fmt(row.hits * 10)));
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
      [row.rank, row.name, row.played, row.hits, row.hits, row.hits * 10]
    )];
    const csv = '\uFEFF' + values.map(row => row.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    const link = node('a', '');
    link.href = url;
    link.download = 'نتائج-مسابقة-الرياضيات.csv';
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
    const title = solo ? (certified ? 'أتممت السباق!' : 'نتيجة مشاركتك') : 'نتائج السباق الصفي';
    const subtitle = solo ? (certified ? 'اطبع شهادتك بالاتجاه الأفقي، أو اختر «حفظ بصيغة PDF» من نافذة الطباعة.' : 'تُمنح شهادة الإنجاز عند إكمال أسئلة السباق.')
      : 'كل إجابة صحيحة تمنح صاحبها ١٠ نقاط ونجمة واحدة. يتشارك أصحاب النقاط المتساوية الترتيب نفسه.';
    main.append(titleArea(title, subtitle));
    const paper = certified ? makeCertificate(rows[0], total, logo, completedAt) : makeLeaderboard(rows, completed, total, logo);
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
