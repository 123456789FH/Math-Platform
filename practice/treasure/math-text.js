/* The worksheets read operations from right to left. Digits within a number
   retain their usual order. Lay out complete tokens rather than bidi runs. */
(() => {
  'use strict';

  const escape = value => String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[ch]));
  const spoken = {
    '■':'العدد المجهول', '□':'العدد المجهول', '×':'ضرب', '÷':'مقسومًا على',
    '+':'زائد', '−':'ناقص', '-':'ناقص', '=':'يساوي', '≠':'لا يساوي',
    '>':'أكبر من', '<':'أصغر من', '(':'افتح القوس', ')':'أغلق القوس', '٠':'صفر'
  };
  const tokens = expression => String(expression).match(/[0-9٠-٩۰-۹]+(?:[٫٬.,][0-9٠-٩۰-۹]+)*|[^\s]/gu) || [];
  const words = parts => parts.map(t => spoken[t] || t).join(' ');

  function formula(expression){
    const parts = tokens(expression);
    const cells = parts.map(t => {
      const slot = t === '■' || t === '□';
      const mirror = ['(',')','<','>'].includes(t);
      // LTR isolation belongs to each token separately, including the full number.
      return '<bdi dir="ltr" aria-hidden="true" class="math-token'+(slot?' math-slot':'')+
        (mirror?' math-mirror':'')+'">'+(slot?'□':escape(t))+'</bdi>';
    }).join('');
    return '<span class="math formula-rtl" dir="rtl" role="math" aria-label="'+
      escape(words(parts))+'">'+cells+'</span>';
  }
  function rich(value){
    return String(value).split(/(⟦[^⟧]+⟧)/gu).map(piece =>
      piece.startsWith('⟦') && piece.endsWith('⟧') ? formula(piece.slice(1,-1)) : escape(piece)
    ).join('');
  }
  function speech(value){
    return String(value).replace(/⟦([^⟧]+)⟧/gu, (_, expression)=>words(tokens(expression)));
  }

  window.TreasureMath = Object.freeze({formula, rich, speech});
})();
