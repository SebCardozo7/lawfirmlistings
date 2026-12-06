/**
 * The deadline engine, shared by the three comparison builds so that what differs between them
 * is art direction and nothing else. Each page ships its data in a <script type="application/
 * json" id="engine-data"> and uses the same element ids; everything about how it looks is in
 * each page's own stylesheet.
 *
 * It runs entirely in the browser. Nothing a visitor types about what happened to them and when
 * is sent anywhere, which is the right default for the question this page asks.
 */
(function () {
  var node = document.getElementById('engine-data');
  if (!node) return;
  var data = JSON.parse(node.textContent);
  var engine = data.engine, roll = data.roll || [];

  var byCode = {};
  engine.forEach(function (s) { byCode[s.code] = s; });

  var LABEL = {}, FROM = {};
  (data.claims || []).forEach(function (c) { LABEL[c[0]] = c[2]; FROM[c[0]] = c[3]; });

  var el = function (id) { return document.getElementById(id); };
  var fmt = function (d) {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  var set = function (id, text) { var n = el(id); if (n) n.textContent = text; };
  var html = function (id, s) { var n = el(id); if (n) n.innerHTML = s; };
  var show = function (id, on) { var n = el(id); if (n) n.hidden = !on; };

  function paintMap(code) {
    var tiles = document.querySelectorAll('[data-state]');
    for (var i = 0; i < tiles.length; i++) {
      tiles[i].classList.toggle('is-on', tiles[i].getAttribute('data-state') === code);
    }
  }

  function answer(e) {
    if (e) e.preventDefault();
    var code = el('state').value, claim = el('claim').value, when = el('when').value;
    if (!code || !when) {
      set('hint', 'A state and a date, and it works the rest out.');
      return;
    }
    var s = byCode[code], rule = s && s[claim];
    if (!rule) {
      // Hide the previous answer rather than leave it up. A stale Colorado count sitting under
      // a freshly chosen New York is worse than no answer at all.
      show('answer', false);
      set('hint', 'We have not read ' + (s ? s.state : 'that state') + ' for that claim yet. '
        + 'It is on this month’s list.');
      return;
    }
    set('hint', 'Change any of the three and it works it out again.');

    var start = new Date(when + 'T00:00:00');
    var due = new Date(start.getTime());
    // Months, not years: New York's malpractice deadline is two years and six months.
    due.setMonth(due.getMonth() + rule.months);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var left = Math.round((due - today) / 86400000);
    var past = left <= 0;

    set('days', past ? '0' : left.toLocaleString('en-US'));
    set('daysLabel', past ? 'days left on the ordinary rule'
                          : (left === 1 ? 'day left' : 'days left'));
    html('deadline', past
      ? 'On the ordinary rule, the deadline for ' + LABEL[claim] + ' in ' + s.state
        + ' was <b>' + fmt(due) + '</b>, and it has passed. That is not the end of it: the '
        + 'exceptions below are exactly the sort of thing that moves a date, and they are worth '
        + 'an hour of a lawyer’s time today rather than next week.'
      : 'On the ordinary rule, ' + LABEL[claim] + ' in ' + s.state
        + ' has to be filed by <b>' + fmt(due) + '</b>.');
    set('period', rule.clock ? rule.period + '. ' + rule.clock
                             : rule.period + ', running from ' + FROM[claim] + '.');

    if (rule.simple) {
      show('compound', false);
    } else {
      show('compound', true);
      html('compound',
        '<b>This state’s rule is not a single number.</b> The date above is the ordinary '
        + 'one, and ' + s.state + ' writes it as “' + rule.period + '”. Which part '
        + 'applies depends on facts we do not have, so read the section below before you rely '
        + 'on the count.');
    }

    // The nine states with a file of their own carry the section and the clock but not yet the
    // verbatim text, so the heading says what is under it rather than promising a quotation.
    set('citeHead', rule.quote ? 'What ' + s.state + ' actually says'
                               : 'Where this comes from in ' + s.state);
    set('statute', rule.statute);
    set('quote', rule.quote || '');
    show('quote', !!rule.quote);
    var src = el('srcUrl'); if (src) src.href = rule.url;
    set('via', 'Read from ' + (s.via || 'the state code'));
    if (rule.detail) { set('detail', rule.detail); show('detail', true); }
    else { show('detail', false); }
    html('next', 'Next: <a href="/cities/">the firms we have read in ' + s.state
      + '</a>, and what each of them publishes about how it charges.');

    // The optional timeline: how much of the window is already gone. A page that wants it puts
    // an element with id "bar" on the page and reads --pct; the rest ignore all of this.
    var span = Math.round((due - start) / 86400000);
    var gone = Math.max(0, Math.min(span, Math.round((today - start) / 86400000)));
    var pct = span > 0 ? Math.round((gone / span) * 100) : 100;
    var bar = el('bar');
    if (bar) bar.style.setProperty('--pct', pct + '%');
    set('barStart', fmt(start));
    set('barEnd', fmt(due));
    set('barPct', pct + '%');
    set('barGone', gone.toLocaleString('en-US'));
    set('barSpan', span.toLocaleString('en-US'));

    paintMap(code);
    show('answer', true);
    var box = el('answer');
    if (e && box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var form = el('q');
  if (form) {
    form.addEventListener('submit', answer);
    ['claim', 'state', 'when'].forEach(function (id) {
      var n = el(id);
      if (n) n.addEventListener('change', function () { if (el('answer') && !el('answer').hidden) answer(null); });
    });
  }

  // Clicking a state on the map fills the form, which is the whole point of drawing one.
  document.querySelectorAll('[data-state]').forEach(function (t) {
    t.addEventListener('click', function () {
      el('state').value = t.getAttribute('data-state');
      if (!el('when').value) { el('when').focus(); paintMap(t.getAttribute('data-state')); return; }
      answer(null);
      var box = el('answer');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  var reg = el('r');
  if (reg) {
    reg.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = el('who').value.trim().toLowerCase();
      var box = el('roll');
      if (!box) return;
      if (!q) { box.hidden = true; return; }
      var hits = roll.filter(function (a) { return a.n.toLowerCase().indexOf(q) !== -1; })
                     .slice(0, 8);
      box.hidden = false;
      box.innerHTML = '';
      if (!hits.length) {
        var p = document.createElement('p');
        p.className = 'miss';
        p.textContent = 'Nobody by that name is on the part of the roll we have read. That is a '
          + 'gap in our reading, not a finding about the person: today this covers New York only.';
        box.appendChild(p);
        return;
      }
      hits.forEach(function (a) {
        var row = document.createElement('div');
        row.className = 'rrow';
        var name = document.createElement('b');
        name.textContent = a.n;
        var meta = document.createElement('span');
        meta.className = 'rmeta';
        meta.textContent = a.t + ' registration ' + a.b
          + (a.y ? ' · admitted ' + a.y : '') + ' · ' + a.s;
        var at = document.createElement('a');
        at.href = a.u;
        at.textContent = a.f;
        row.appendChild(name); row.appendChild(meta); row.appendChild(at);
        box.appendChild(row);
      });
    });
  }
})();
