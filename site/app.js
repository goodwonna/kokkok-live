(function(){var d=document.createElement('div');d.className='slogan';d.innerHTML="<style>.slogan{background:#ffc533;color:#14163a;font:800 17px/1.4 Pretendard,system-ui,sans-serif;padding:11px 16px;text-align:center;letter-spacing:-.2px}.sl-s{display:none}@media(max-width:520px){.sl-l{display:none}.sl-s{display:inline}}</style><span class='sl-l'>꼭 필요한 ETF 정보만 콕! ETF비서 콕콕이</span><span class='sl-s'>ETF, 꼭 볼 것만 콕!</span>";document.body.insertBefore(d,document.body.firstChild);})();window.__err=[];const RAW={}; const calcs={}, draws={};
window.claude={use:async()=>({})};
window.dash={data(id){ if(RAW[id]) return {status:'ok',data:RAW[id]}; if(calcs[id]){const c=calcs[id]; if(!c.v){c.v=c.fn(...c.inputs.map(i=>dash.data(i).data));} return {status:'ok',data:c.v};} return {status:'missing',data:[]};},
calc(id,o){calcs[id]=o}, draw(n,f){ if(!f){ document.querySelectorAll('[data-draw="'+n+'"]').forEach(el=>{try{draws[n](el)}catch(e){__err.push(n+': '+e.message)}}); return;} draws[n]=f}, colors:['red'], params(){return {}}, setLink(){}, onData(f){f()}};


window.KX = {
  won(v) { return v == null || v === '' || isNaN(+v) ? '—' : d3.format(',')(Math.round(+v)) + '원'; },
  n(v) { return v == null || isNaN(+v) ? '—' : d3.format(',')(Math.round(+v)); },
  pct(v, d) { if (v == null || isNaN(+v)) return '—'; const n = +v; return (n > 0 ? '+' : '') + d3.format('.' + (d ?? 1) + 'f')(n) + '%'; },
  cls(v) { const n = +v; return n > 0 ? 'rise' : n < 0 ? 'fall' : 'flat'; },
  el(tag, cls, text, attrs) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); return e; },
  rows(id) { const d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) ? d.data : null; },
  failed(id) { return dash.data(id).status === 'error'; },
  palette: ['#14163a', '#ffc533', '#4f7cff', '#2bb5a0', '#b9a6ff', '#7c3aed', '#64748b', '#ec4899', '#84cc16', '#fb923c'],
  PLABEL: { r1m: '1개월', r3m: '3개월', r6m: '6개월', r1y: '1년', r3y: '3년' },
  st: { rk: 'win', sf: 'all', g: '전체', p: 'r1y', sel: null, range: 252, sig: null }
};

dash.calc('sigsum', {
  title: '시그널별 개수',
  description: '오늘 매수 신호·매수 근접·관망·과열 ETF 수',
  inputs: ['signals'],
  fn: (signals) => { const c = (k) => signals.filter((s) => s.sig === k).length; return [{ buy: c('buy'), near: c('near'), wait: c('wait'), hot: c('hot') }]; }
});

dash.calc('btsum', {
  title: '규칙 vs 단순 보유',
  description: '시그널 규칙 누적 수익률이 단순 보유보다 높았던 ETF 수',
  inputs: ['backtest'],
  fn: (backtest) => [{ beat: backtest.filter((b) => +b.total > +b.buyhold).length, total: backtest.length }]
});

/* listeners only: tabs, filters, add */
(function () {
  const tabs = Array.from(document.querySelectorAll('.kx .nav [role="tab"]'));
  const show = (id, link) => {
    tabs.forEach((t) => { const on = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.kx [role="tabpanel"]').forEach((p) => { p.hidden = p.id !== id; });
    if (link) dash.setLink(id);
  };
  KX.show = show;
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.getAttribute('aria-controls'), true));
    t.addEventListener('keydown', (ev) => {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      const n = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); show(n.getAttribute('aria-controls'), true);
    });
  });
  const h = (location.hash || '').slice(1);
  if (['portfolio', 'signals', 'finder'].includes(h)) show(h, false);
  let before = null;
  window.addEventListener('beforeprint', () => { before = Array.from(document.querySelectorAll('.kx [role="tabpanel"]')).map((p) => p.hidden); document.querySelectorAll('.kx [role="tabpanel"]').forEach((p) => { p.hidden = false; }); });
  window.addEventListener('afterprint', () => { if (!before) return; document.querySelectorAll('.kx [role="tabpanel"]').forEach((p, i) => { p.hidden = before[i]; }); before = null; });

  const group = (sel, key, redraw) => document.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => {
    KX.st[key] = b.dataset[key];
    document.querySelectorAll(sel).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    redraw.forEach((r) => dash.draw(r));
  }));
  const bg = document.getElementById('sheet-bg');
  KX.sheet = (id) => {
    document.querySelectorAll('.kx .bsheet').forEach((x) => { const on = x.id === id; if (on) { x.hidden = false; requestAnimationFrame(() => x.classList.add('open')); x.scrollTop = 0; } else { x.classList.remove('open'); x.hidden = true; } });
    if (bg) { bg.hidden = !id; requestAnimationFrame(() => bg.classList.toggle('open', !!id)); }
    document.documentElement.style.overflow = id ? 'hidden' : '';
    if (id) { const c = document.querySelector('#' + id + ' [data-close]'); if (c) c.focus({ preventScroll: true }); }
  };
  if (bg) bg.addEventListener('click', () => KX.sheet(null));
  document.querySelectorAll('.kx [data-close]').forEach((b) => b.addEventListener('click', () => KX.sheet(null)));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') KX.sheet(null); });
  const _show = KX.show; KX.show = (id, link) => { KX.sheet(null); _show(id, link); };
  tabs.forEach((t) => t.addEventListener('click', () => KX.sheet(null)));
  group('.kx [data-sf]', 'sf', ['sigtable']);
  group('.kx [data-rk]', 'rk', ['sigrank', 'rkdesc', 'rkhead']);
  group('.kx [data-g]', 'g', ['etftable', 'detail']);
  group('.kx [data-p]', 'p', ['etftable', 'periodth', 'ranks', 'detail']);

})();


KX.ymd = (v) => { const m = String(v || '').match(/(\d{4})-?(\d{2})-?(\d{2})/); if (!m) return null; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return { m: +m[2], d: +m[3], w: '일월화수목금토'[d.getUTCDay()] }; };
KX.dstr = (v) => { const x = KX.ymd(v); return x ? x.m + '.' + String(x.d).padStart(2, '0') + '(' + x.w + ')' : '—'; };
KX.base = () => { const r = KX.rows('etfs'); return r && r.length ? r[0].asof : null; };
KX.stampOf = (k) => {
  const live = window.__live ? window.__live : null, dly = window.__liveKind === 'delay', b = KX.dstr(KX.base());
  const sm = (KX.rows('pf_summary') || [])[0] || {};
  const mac = KX.rows('macro') || [];
  const T = {
    px:     live ? ['live', '실시간', live + ' · 토스증권'] : ['close', '종가', b + ' 기준 · 평일 08:07 갱신'],
    tape:   live ? ['live', '실시간', live] : ['close', '종가', b],
    sig:    live ? ['live', '실시간', live + ' · 매수가·손절가는 ' + b + ' 종가 기준'] : ['close', '종가', b + ' 기준 · 평일 08:07 갱신'],
    pf:     sm.asof === '시작 전' ? ['wait', '운용 전', KX.dstr(sm.since) + ' 첫 거래일부터 반영'] : live ? ['live', '실시간 평가', live] : ['close', '정산', KX.dstr(sm.asof || KX.base()) + ' 종가'],
    hist:   ['close', '정산', '매일 장 마감 후 16:18 추가' + (sm.asof && sm.asof !== '시작 전' ? ' · ' + KX.dstr(sm.asof) + '까지' : '')],
    orders: ['close', '주문', b + ' 종가로 계산 · 다음 거래일 체결 확인'],
    trades: ['close', '체결', '장 마감 후 16:18 정산 반영'],
    rank:   live ? ['live', '실시간', live + ' (등락률) · 기간 수익률은 ' + b + ' 종가'] : ['close', '종가', b + ' 기준'],
    chart:  ['close', '일봉', b + ' 종가까지'],
    bt:     ['close', '백테스트', '최근 3년 일봉 · ' + b + '까지'],
    macro:  ['close', '종가', (mac.length ? KX.dstr(mac[0].asof || KX.base()) : b) + ' · Yahoo Finance'],
  };
  return T[k] || T.px;
};
KX.stampEl = (k) => { let [c, lab, txt] = KX.stampOf(k); if (c === 'live' && window.__liveKind === 'delay') { c = 'delay'; lab = lab.replace('실시간', '지연'); } const e = KX.el('span', 'stamp st-' + c, null, { title: lab + ' ' + txt }); e.append(KX.el('b', null, lab), ' ' + txt); return e; };
dash.draw('stamp', (el) => { const k = el.dataset.k; if (!KX.rows('etfs')) { el.replaceChildren(); return; }
  if (k === 'tape') { let [c, lab, txt] = KX.stampOf('tape'); if (c === 'live' && window.__liveKind === 'delay') { c = 'delay'; lab = '지연'; } el.className = 'tp-st st-' + c; el.textContent = lab + ' ' + txt; return; }
  el.replaceChildren(KX.stampEl(k)); });

dash.draw('asof', (el) => { const r = KX.rows('etfs'); el.textContent = r && r.length ? r[0].asof : '—'; });

dash.draw('hero', (el) => {
  const r = (KX.rows('pf_summary') || [])[0];
  if (!r) { el.textContent = KX.failed('pf_summary') ? '포트폴리오를 불러오지 못했어요' : '—'; return; }
  const m = (f, t, c, tag) => KX.el(tag || 'span', c || null, t, { 'data-source': 'pf_summary', 'data-field': f, 'data-row': '0' });
  el.replaceChildren(m('value', KX.won(r.value), 'big', 'div'));
  const pl = KX.el('div', 'pl ' + KX.cls(r.ret_pct));
  pl.append('누적 ', m('ret_pct', KX.pct(r.ret_pct, 2)));
  if (r.kospi_pct != null) pl.append(KX.el('span', null, ' · 같은 기간 코스피 '), m('kospi_pct', KX.pct(r.kospi_pct, 2)));
  const meta = KX.el('div', 'meta');
  if (r.asof === '시작 전') meta.append(m('since', r.since), ' 운용 시작 · 첫날 시가에 편입해요');
  else meta.append(m('since', r.since), ' 시작 · ', m('days', r.days + '거래일'), ' · 오늘 ', m('day_pnl', (r.day_pnl > 0 ? '+' : '') + d3.format(',')(r.day_pnl) + '원'), ' · 현금 ', m('cash', KX.won(r.cash)));
  el.append(pl, meta);
});

dash.draw('idx', (el) => {
  const rows = KX.rows('macro');
  if (!rows) { el.textContent = KX.failed('macro') ? '시장 지표를 불러오지 못했어요' : '—'; return; }
  el.replaceChildren(...rows.map((r) => {
    const w = 'key=' + encodeURIComponent(r.key);
    const d = KX.el('div'); d.append(KX.el('div', 'n', r.label + (r.asof ? ' ' : ''), null)); if (r.asof) d.firstChild.append(KX.el('small', 'idx-d', KX.dstr(r.asof).slice(0, 5)));
    const v = r.unit === '%' ? r.value + '%' : r.unit === '원' ? d3.format(',.1f')(r.value) : d3.format(',.2f')(r.value);
    d.append(KX.el('b', null, v, { 'data-source': 'macro', 'data-field': 'value', 'data-where': w }));
    const n = +r.change;
    d.append(KX.el('span', 'c ' + KX.cls(n), (n > 0 ? '▲ ' : n < 0 ? '▼ ' : '') + Math.abs(n) + r.change_unit, { 'data-source': 'macro', 'data-field': 'change', 'data-where': w }));
    return d;
  }));
});

dash.draw('focus', (el) => {
  const f = KX.rows('focus');
  if (!f) { el.textContent = KX.failed('focus') ? '불러오지 못했어요' : '—'; return; }
  const col = { buy: 'var(--rise)', near: '#f59e0b', risk: 'var(--fall)', hot: '#7c3aed', order: 'var(--navy)' };
  if (!f.length) { el.replaceChildren(KX.el('li', 'muted', '오늘은 눈여겨볼 변화가 없어요.')); return; }
  el.replaceChildren(...f.map((r) => { const li = KX.el('li', null, null, { tabindex: '0', role: 'button', 'aria-label': r.label + ' · ' + r.text });
    const lb = KX.el('span', 'lb'); const i = KX.el('i', 'fi k-' + (col[r.kind] ? r.kind : 'order')); lb.append(i, r.label);
    li.append(lb, KX.el('span', null, r.text, { 'data-source': 'focus', 'data-field': 'text', 'data-where': 'kind=' + encodeURIComponent(r.kind) }));
    const go = () => KX.openSig(r.ticker); li.addEventListener('click', go); li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') go(); });
    return li; }));
});
dash.draw('allocnote', (el) => { const h = KX.rows('pf_holdings') || []; el.textContent = h.some((r) => r.qty > 0) ? '평가금액 기준 비중 (나머지는 현금)' : '목표 비중 (첫 거래일 편입 전)'; });
KX.wts = (h) => { const live = h.some((r) => r.qty > 0); return h.map((r) => ({ r, w: live ? +r.weight_pct : +r.target_pct, f: live ? 'weight_pct' : 'target_pct' })); };
dash.draw('alloc', (el) => {
  const h = KX.rows('pf_holdings') || [];
  const ws = KX.wts(h).filter((x) => x.w > 0);
  el.replaceChildren(); if (!ws.length) return;
  const S = 220, R = S / 2, svg = d3.select(el).append('svg').attr('width', S).attr('height', S).attr('viewBox', '0 0 ' + S + ' ' + S);
  const g = svg.append('g').attr('transform', 'translate(' + R + ',' + R + ')');
  const arcs = d3.pie().sort(null).value((x) => x.w).padAngle(0.012)(ws);
  g.selectAll('path').data(arcs).join('path').attr('d', d3.arc().innerRadius(R * 0.64).outerRadius(R).cornerRadius(4)).attr('fill', (d) => KX.palette[h.indexOf(d.data.r) % KX.palette.length]);
  const live = h.some((r) => r.qty > 0);
  const c = KX.el('div', 'dc'); c.append(KX.el('b', null, ws.length + '종목'), KX.el('span', null, live ? '평가금액 비중' : '목표 비중')); el.append(c);
});
dash.draw('alegend', (el) => {
  const h = KX.rows('pf_holdings') || [];
  const base = (KX.rows('pf_summary') || [])[0], tot = base && base.value ? +base.value : 10000000;
  el.replaceChildren(...KX.wts(h).map((x) => { const s = KX.el('div', 'lr'); const dot = KX.el('i'); dot.style.background = KX.palette[h.indexOf(x.r) % KX.palette.length];
    s.append(dot, KX.el('span', null, x.r.name), KX.el('b', 'num', x.w + '%', { 'data-source': 'pf_holdings', 'data-field': x.f, 'data-where': 'ticker=' + encodeURIComponent(x.r.ticker) }),
      KX.el('span', 'amt', '약 ' + KX.n(Math.round(tot * x.w / 100 / 10000)) + '만원')); return s; }));
});


KX.arr = (v) => { if (Array.isArray(v)) return v; if (typeof v === 'string' && v) { try { const j = JSON.parse(v); if (Array.isArray(j)) return j; } catch (e) {} return v.split(',').map(Number).filter((x) => !isNaN(x)); } return []; };

KX.donut = (items, center, sub) => {
  // items: [[label, value, color]]
  const W = 168, R = 80, r0 = 54, svg = d3.create('svg').attr('viewBox', `0 0 ${W} ${W}`).attr('class', 'ab-donut').attr('aria-hidden', 'true');
  const g = svg.append('g').attr('transform', `translate(${W / 2},${W / 2})`);
  const pie = d3.pie().sort(null).value((d) => d[1]).padAngle(0.012);
  const arc = d3.arc().innerRadius(r0).outerRadius(R).cornerRadius(3);
  g.selectAll('path').data(pie(items)).join('path').attr('d', arc).attr('fill', (d) => d.data[2]);
  g.append('text').attr('text-anchor', 'middle').attr('dy', '-0.1em').attr('class', 'dc1').text(center);
  if (sub) g.append('text').attr('text-anchor', 'middle').attr('dy', '1.35em').attr('class', 'dc2').text(sub);
  return svg.node();
};
KX.PAL = ['#14163a', '#ffc533', '#4f7cff', '#2bb5a0', '#b9a6ff', '#ff8a65', '#7c8597', '#f2d27a', '#9bb5ff', '#8fd8c9'];
KX.about = (e, opt) => {
  if (!e || !e.info_easy) return null;
  const bare = opt && opt.bare;
  const box = KX.el('div', 'about');
  if (!bare) { const hd = KX.el('div', 'ab-h'); hd.append(KX.el('i', 'ab-ic'), KX.el('b', null, '이 ETF는?')); box.append(hd); }
  if (!bare) box.append(KX.el('p', 'ab-easy', e.info_easy, { 'data-source': 'etfs', 'data-field': 'info_easy', 'data-where': 'ticker=' + encodeURIComponent(e.ticker) }));
  const chips = KX.el('div', 'ab-chips');
  const dev = e.dev == null ? null : (e.dev > 0 ? '+' : '') + (+e.dev).toFixed(2) + '%';
  [['운용사', e.info_issuer], ['기초지수', e.info_index], ['상장일', e.info_listed], ['순자산', e.info_aum], ['총보수', e.fee == null ? null : e.fee + '%'],
   ['NAV', e.nav ? e.nav + '원' : null], ['괴리율', dev], ['분배수익률(1년)', e.div_yield ? (+e.div_yield).toFixed(2) + '%' : null]].forEach(([k, v]) => { if (v) { const c = KX.el('span'); c.append(KX.el('em', null, k), String(v)); chips.append(c); } });
  box.append(chips);
  if (e.dev != null && Math.abs(e.dev) >= 1) box.append(KX.el('p', 'ab-warn', '괴리율이 ±1%를 넘어요. 시장 가격이 실제 가치(NAV)와 차이가 커서, 지금 사면 ' + (e.dev > 0 ? '비싸게' : '싸게') + ' 사는 셈이에요.'));
  const top = KX.arr(e.top10), sec = KX.arr(e.sectors);
  if (top.length || sec.length) {
    const g = KX.el('div', 'ab-grid');
    if (top.length) {
      const c = KX.el('div', 'ab-pie'); c.append(KX.el('h4', null, '구성종목 TOP' + top.length));
      const hasW = top.some((x) => x[1] != null);
      if (hasW) {
        const tw = top.reduce((a, x) => a + (+x[1] || 0), 0), rest = Math.max(0, 100 - tw);
        const items = top.map((x, i) => [x[0], +x[1] || 0, KX.PAL[i % 10]]); if (rest > 0.5) items.push(['나머지', rest, '#e6e3da']);
        const row = KX.el('div', 'pie-row'); row.append(KX.donut(items, tw.toFixed(0) + '%', 'TOP' + top.length + ' 합계'));
        const lg = KX.el('ol', 'plg'); items.forEach((x) => { const li = KX.el('li'); const d = KX.el('i'); d.style.background = x[2]; li.append(d, KX.el('span', 'n', x[0]), KX.el('b', null, x[1].toFixed(1) + '%')); lg.append(li); });
        row.append(lg); c.append(row);
      } else {
        const ol = KX.el('ol', 'plg nw'); top.forEach((x, i) => { const li = KX.el('li'); li.append(KX.el('em', null, String(i + 1)), KX.el('span', 'n', x[0])); ol.append(li); });
        c.append(ol, KX.el('p', 'small muted', '해외 종목은 비중이 공개되지 않아 이름만 보여 드려요.'));
      }
      g.append(c);
    }
    if (sec.length) {
      const c = KX.el('div', 'ab-pie'); c.append(KX.el('h4', null, '업종 비중'));
      const items = sec.map((x, i) => [x[0], +x[1], KX.PAL[i % 10]]), tot = items.reduce((a, x) => a + x[1], 0);
      if (tot < 99) items.push(['기타', 100 - tot, '#e6e3da']);
      const row = KX.el('div', 'pie-row'); row.append(KX.donut(items, items[0][0], (+items[0][1]).toFixed(0) + '%'));
      const lg = KX.el('ol', 'plg'); items.forEach((x) => { const li = KX.el('li'); const d = KX.el('i'); d.style.background = x[2]; li.append(d, KX.el('span', 'n', x[0]), KX.el('b', null, x[1].toFixed(0) + '%')); lg.append(li); });
      row.append(lg); c.append(row); g.append(c);
    }
    box.append(g);
  }
  // 투자자별 매매 (최근 5일 합계)
  const fl = KX.arr(e.flow);
  if (fl.length) {
    const c = KX.el('div', 'ab-flow'); c.append(KX.el('h4', null, '누가 사고 팔았나 · 최근 ' + fl.length + '거래일'));
    const tiles = KX.el('div', 'fl-tiles');
    [['개인', 1], ['외국인', 2], ['기관', 3]].forEach(([nm, k]) => {
      const v = fl.reduce((a, x) => a + (+x[k] || 0), 0);
      const t = KX.el('div', 'fl ' + (v > 0 ? 'up' : v < 0 ? 'dn' : ''));
      t.append(KX.el('span', 'k', nm), KX.el('b', null, (v > 0 ? '+' : '') + KX.n(v) + '주'), KX.el('span', 's', v > 0 ? '순매수' : v < 0 ? '순매도' : '변화 없음'));
      tiles.append(t); });
    c.append(tiles, KX.el('p', 'ab-note', fl[fl.length - 1][0] + '~' + fl[0][0] + ' 순매수 합계 (네이버 증권)'));
    box.append(c);
  }
  // 관련 뉴스
  const nw = KX.arr(e.news);
  if (nw.length) {
    const c = KX.el('div', 'ab-news'); c.append(KX.el('h4', null, '관련 뉴스'));
    const ul = KX.el('ul'); nw.forEach((x) => { const li = KX.el('li'); const a = KX.el('a', null, x[0], { href: x[3], target: '_blank', rel: 'noopener' });
      const d = String(x[2] || ''); li.append(a, KX.el('span', null, (x[1] || '') + (d.length === 8 ? ' · ' + d.slice(4, 6) + '.' + d.slice(6) : ''))); ul.append(li); });
    c.append(ul); box.append(c);
  }
  // 바로가기
  const L = e.links || {};
  if (L.talk || L.toss) {
    const c = KX.el('div', 'ab-links');
    [['talk', '네이버 종목토론방', '투자자들 이야기 보기'], ['naver', '네이버 증권', '시세·분배금·공시'], ['toss', '토스증권', '앱에서 열기']].forEach(([k, t, sub]) => {
      if (!L[k]) return; const a = KX.el('a', 'lk lk-' + k, null, { href: L[k], target: '_blank', rel: 'noopener' }); a.append(KX.el('b', null, t), KX.el('span', null, sub)); c.append(a); });
    box.append(c);
  }
  if (e.info_desc) { const d = KX.el('details', 'ab-more'); d.append(KX.el('summary', null, '운용사 설명 원문 보기'), KX.el('p', null, e.info_desc)); box.append(d); }
  box.append(KX.el('p', 'ab-src', '출처: 네이버 증권 · 구성종목·업종·운용 정보 ' + (e.info_at ? KX.dstr(e.info_at) + ' 조회(주 1회 갱신)' : '주 1회 갱신') + ' · NAV·괴리율·매매동향·뉴스 ' + (e.built_at ? KX.dstr(e.built_at) + ' ' + e.built_at.slice(11, 16) + ' 조회' : '매일 갱신') + ' · 쉬운 설명은 자동 요약'));
  return box;
};
KX.openSig = (t) => { KX.st.sig = t; KX.show('signals', true); dash.draw('sigpick'); dash.draw('sigdetail'); KX.sheet('sig-one'); };


dash.draw('herocards', (el) => {
  const h = KX.rows('pf_holdings'); if (!h) { el.replaceChildren(); return; }
  const E = {}; (KX.rows('etfs') || []).forEach((e) => { E[e.ticker] = e; });
  el.replaceChildren(...h.map((r) => {
    const e = E[r.ticker] || {}, w = 'ticker=' + encodeURIComponent(r.ticker);
    const b = KX.el('button', 'hc', null, { type: 'button', 'aria-label': r.name + ' 시그널 보기' });
    const top = KX.el('div', 'hc-top'); top.append(KX.el('span', 'pill p-' + r.sig, r.sig_label, { 'data-source': 'pf_holdings', 'data-field': 'sig_label', 'data-where': w }), KX.el('span', 'code', r.ticker));
    const d = KX.el('div', 'hd'); d.append('목표 비중 ', KX.el('em', null, r.target_pct + '%')); d.append(KX.el('br')); d.append(KX.el('span', null, r.action || '보유', { 'data-source': 'pf_holdings', 'data-field': 'action', 'data-where': w }));
    const bt = KX.el('div', 'hb'); bt.append(KX.el('span', 'go', '시그널 보기 ›'));
    const sp = KX.arr(e.spark).slice(-60);
    if (sp.length > 2) { const lo = Math.min(...sp), hi = Math.max(...sp), W = 120, H = 40;
      const pts = sp.map((v, k) => (k * W / (sp.length - 1)).toFixed(1) + ',' + (H - 3 - (hi === lo ? 0.5 : (v - lo) / (hi - lo)) * (H - 6)).toFixed(1)).join(' ');
      const up = sp[sp.length - 1] >= sp[0];
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'sp'); svg.setAttribute('aria-hidden', 'true');
      const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); pl.setAttribute('points', pts); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', up ? '#e5263b' : '#2f6bff'); pl.setAttribute('stroke-width', '2'); pl.setAttribute('stroke-linejoin', 'round');
      svg.append(pl); bt.append(svg); }
    b.append(top, KX.el('div', 'hn', r.name), d, bt);
    b.addEventListener('click', () => KX.openSig(r.ticker));
    return b; }));
  const nx = document.getElementById('hrail-next'), rl = document.getElementById('hrail');
  if (nx && rl) nx.onclick = () => rl.scrollBy({ left: 400, behavior: 'smooth' });
});

dash.draw('tape', (el) => {
  const r = KX.rows('signals'); if (!r) { el.replaceChildren(); return; }
  const order = { buy: 0, near: 1 };
  const list = r.filter((x) => x.sig === 'buy' || x.sig === 'near').sort((a, b) => order[a.sig] - order[b.sig] || Math.abs(a.gap_pct) - Math.abs(b.gap_pct));
  if (!list.length) { el.replaceChildren(KX.el('span', 'ti', '오늘은 매수 신호나 매수 근접 ETF가 없어요')); el.style.animation = 'none'; return; }
  const one = () => list.map((x) => { const s = KX.el('button', 'ti', null, { type: 'button', 'aria-label': x.name + ' 시그널 보기' });
    s.append(KX.el('span', 'bd s-' + x.sig, x.label), KX.el('b', null, x.name), KX.el('span', 'p', '매수가 ' + KX.n(x.entry) + '원 · 지금보다 ' + KX.pct(x.gap_pct)));
    s.addEventListener('click', () => KX.openSig(x.ticker)); return s; });
  el.replaceChildren(...one(), ...one());
  el.style.animationDuration = Math.max(40, list.length * 7) + 's';
});

dash.draw('pfcards', (el) => {
  const h = KX.rows('pf_holdings'); if (!h) { el.replaceChildren(); return; }
  const E = {}; (KX.rows('etfs') || []).forEach((e) => { E[e.ticker] = e; });
  el.replaceChildren(...h.map((r, i) => {
    const w = 'ticker=' + encodeURIComponent(r.ticker), e = E[r.ticker] || {};
    const b = KX.el('button', 'pc', null, { type: 'button', role: 'listitem', 'aria-label': r.name + ' 시그널 보기' });
    const tg = KX.el('div', 'tg'); tg.append(KX.el('span', 'bd s-' + r.sig, r.sig_label), KX.el('span', 'tw2', '목표 ' + r.target_pct + '%'));
    b.append(KX.el('span', 'no', String(i + 1)), tg, KX.el('span', 'nm', r.name), KX.el('span', 'cd', r.ticker + (r.qty ? ' · ' + KX.n(r.qty) + '주' : '')));
    if (r.ret_pct == null) { b.append(KX.el('span', 'lb', '편입 전'), KX.el('span', 'rt wait', r.action || '대기')); }
    else { const v = +r.ret_pct; b.append(KX.el('span', 'lb', '*평가 수익률'));
      const rt = KX.el('span', 'rt ' + KX.cls(v), null, { 'data-source': 'pf_holdings', 'data-field': 'ret_pct', 'data-where': w }); rt.append((v > 0 ? '+' : '') + v.toFixed(1)); rt.append(KX.el('small', null, '%')); b.append(rt); }
    const ft = KX.el('span', 'ft'); ft.append('현재가 ' + KX.won(r.close));
    if (e.chg_pct != null) ft.append(KX.el('span', KX.cls(e.chg_pct), (e.chg_pct > 0 ? '▲ ' : e.chg_pct < 0 ? '▼ ' : '') + Math.abs(e.chg_pct).toFixed(2) + '%'));
    b.append(ft);
    b.addEventListener('click', () => KX.openSig(r.ticker));
    return b; }));
});

dash.draw('pftable', (tb) => {
  const h = KX.rows('pf_holdings'); if (!h) { tb.replaceChildren(); return; }
  tb.replaceChildren(...h.map((r) => { const w = 'ticker=' + encodeURIComponent(r.ticker);
    const tr = KX.el('tr', 'click', null, { 'data-key': encodeURIComponent(r.ticker), tabindex: '0', 'aria-label': r.name + ' 시그널 보기' });
    const mk = (f, t, c) => KX.el('span', c || null, t, { 'data-source': 'pf_holdings', 'data-field': f, 'data-where': w });
    const n = KX.el('td'); n.append(KX.el('span', 'nm', r.name), KX.el('span', 'cd', r.ticker));
    const sg = KX.el('td'); sg.append(KX.el('span', 'bd s-' + r.sig, r.sig_label));
    const ac = KX.el('td'); ac.style.textAlign = 'left'; ac.append(mk('action', r.action));
    const pnl = KX.el('td'); if (r.pnl == null) pnl.append('—'); else { pnl.append(mk('pnl', (r.pnl > 0 ? '+' : '') + KX.n(r.pnl), KX.cls(r.pnl))); pnl.append(KX.el('div', 'sub ' + KX.cls(r.ret_pct), KX.pct(r.ret_pct, 2))); }
    tr.append(n, sg, ac, KX.el('td', null, r.target_pct + '%'), KX.el('td', null, r.qty ? KX.n(r.qty) + '주' : '—'), KX.el('td', null, KX.n(r.avg)), KX.el('td', null, KX.n(r.close)),
      pnl, KX.el('td', 'fall', KX.n(r.stop)), KX.el('td', null, KX.n(r.tp)));
    tr.addEventListener('click', () => KX.openSig(r.ticker)); tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') KX.openSig(r.ticker); });
    return tr; }));
});

dash.draw('pfchart', (el) => {
  const h = KX.rows('pf_history');
  el.replaceChildren();
  if (!h) { el.textContent = KX.failed('pf_history') ? '기록을 불러오지 못했어요' : '—'; return; }
  if (h.length < 2) { el.append(KX.el('div', 'empty', h.length ? '첫 거래일 정산을 마쳤어요. 거래일이 쌓이면 추이가 그려져요.' : '첫 거래일 장이 끝나면 정산해서 이곳에 수익률 추이가 쌓여요.')); return; }
  const P = d3.utcParse('%Y-%m-%d');
  const a = h.map((d) => ({ date: P(d.date), v: +d.ret_pct })), k = h.filter((d) => d.kospi_pct != null).map((d) => ({ date: P(d.date), v: +d.kospi_pct }));
  requestAnimationFrame(() => {
    const W = el.clientWidth || 600, H = 220, m = { l: 8, r: 52, t: 10, b: 24 };
    const x = d3.scaleUtc().domain(d3.extent(a, (p) => p.date)).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain(d3.extent([...a, ...k, { v: 0 }], (p) => p.v)).nice().range([H - m.b, m.t]);
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H);
    svg.append('g').attr('transform', 'translate(0,' + (H - m.b) + ')').call(d3.axisBottom(x).ticks(Math.max(2, Math.floor(W / 110))).tickFormat(d3.utcFormat('%m.%d'))).call((g) => g.select('.domain').style('stroke', 'var(--cds-chart-axis)')).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-axis)'));
    svg.append('g').attr('transform', 'translate(' + (W - m.r) + ',0)').call(d3.axisRight(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat((t) => t + '%')).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
    const line = d3.line().x((p) => x(p.date)).y((p) => y(p.v));
    if (k.length > 1) svg.append('path').datum(k).attr('d', line).style('fill', 'none').style('stroke', 'var(--color-fg-muted)').style('stroke-width', 1.5).style('stroke-dasharray', '4 3');
    svg.append('path').datum(a).attr('d', line).style('fill', 'none').style('stroke', 'var(--rise)').style('stroke-width', 2.2);
  });
});

dash.draw('orders', (tb) => {
  const o = KX.rows('pf_orders'); if (!o) { tb.replaceChildren(); return; }
  if (!o.length) { const tr = KX.el('tr'); const td = KX.el('td', 'empty', '대기 중인 주문이 없어요.', { colspan: '5' }); td.style.textAlign = 'center'; tr.append(td); tb.replaceChildren(tr); return; }
  tb.replaceChildren(...o.map((r) => { const tr = KX.el('tr'); const nt = KX.el('td', 'muted', r.note); nt.style.textAlign = 'left'; nt.style.whiteSpace = 'normal';
    tr.append(KX.el('td', null, r.name), KX.el('td', null, r.type), KX.el('td', null, r.price == null ? '시가' : KX.n(r.price)), KX.el('td', null, KX.n(r.amount)), nt); return tr; }));
});

dash.draw('trades', (tb) => {
  const t = KX.rows('pf_trades'); if (!t) { tb.replaceChildren(); return; }
  if (!t.length) { const tr = KX.el('tr'); const td = KX.el('td', 'empty', '아직 체결된 매매가 없어요. 첫 거래일 장 마감 후 기록돼요.', { colspan: '8' }); td.style.textAlign = 'center'; tr.append(td); tb.replaceChildren(tr); return; }
  tb.replaceChildren(...t.map((r) => { const tr = KX.el('tr'); const wy = KX.el('td', 'muted', r.why); wy.style.textAlign = 'left'; wy.style.whiteSpace = 'normal';
    const sd = KX.el('td'); sd.append(KX.el('span', 'bd ' + (r.side === '매수' ? 's-near' : 's-tp'), r.side));
    const nmT = KX.el('td', null, r.name); nmT.style.textAlign = 'left';
    tr.append(KX.el('td', null, r.date), nmT, sd, KX.el('td', null, KX.n(r.qty) + '주'), KX.el('td', null, KX.n(r.price)), KX.el('td', null, KX.n(r.amount)),
      KX.el('td', r.pnl == null ? null : KX.cls(r.pnl), r.pnl == null ? '—' : (r.pnl > 0 ? '+' : '') + KX.n(r.pnl)), wy); return tr; }));
});

dash.draw('sigstats', (el) => {
  const d = dash.data('sigsum');
  if (d.status !== 'ok' || !d.data || !d.data.length) { el.textContent = KX.failed('signals') ? '시그널을 불러오지 못했어요' : '—'; return; }
  const r = d.data[0];
  const st = (k, f, c) => { const s = KX.el('div', 'stat'); const kk = KX.el('div', 'k'); kk.append(KX.el('i', 'st-' + f), k); s.append(kk); s.append(KX.el('div', 'n ' + (c || ''), r[f] + '개', { 'data-source': 'sigsum', 'data-field': f, 'data-row': '0' })); return s; };
  el.replaceChildren(st('매수 신호', 'buy', 'rise'), st('매수 근접', 'near'), st('관망', 'wait'), st('과열', 'hot'));
});

KX.ladder = (s, big) => {
  const st = +s.stop, en = +s.entry, tp = +s.tp, c = +s.close;
  const lo = Math.min(st, c) , hi = Math.max(tp, c), pad = (hi - lo) * 0.06;
  const L = lo - pad, R = hi + pad, pos = (v) => ((v - L) / (R - L)) * 100;
  const wrap = KX.el('div', 'pl2' + (big ? ' big' : ''), null, { role: 'img', 'aria-label': '손절 ' + KX.won(st) + ', 매수 ' + KX.won(en) + ', 지금 ' + KX.won(c) + ', 목표 ' + KX.won(tp) });
  const bar = KX.el('div', 'bar');
  const seg = (from, to, cls) => { const d = KX.el('div', 'sg ' + cls); d.style.left = pos(from) + '%'; d.style.width = Math.max(0, pos(to) - pos(from)) + '%'; bar.append(d); };
  seg(L, st, 'z-loss'); seg(st, en, 'z-wait'); seg(en, tp, 'z-gain'); seg(tp, R, 'z-over');
  const pin = KX.el('div', 'pin'); pin.style.left = pos(c) + '%';
  pin.append(KX.el('span', 'bub', big ? '지금 ' + KX.n(c) : '지금'));
  bar.append(pin);
  wrap.append(bar);
  const tk = KX.el('div', 'tks');
  [[st, '손절', 'fall'], [en, '매수', 'rise'], [tp, '목표', 'ok']].forEach(([v, t, cl]) => { const d = KX.el('div', 'tk ' + cl); d.style.left = pos(v) + '%'; d.append(KX.el('b', null, t)); if (big) d.append(KX.el('span', null, KX.n(v))); tk.append(d); });
  wrap.append(tk);
  if (big) {
    const g = (v) => (v / c - 1) * 100;
    const msg = KX.el('div', 'pmsg');
    const where = c < st ? '손절가 아래예요' : c < en ? '매수가보다 낮아요 · 매수 구간 안' : c < tp ? '매수가와 목표가 사이예요' : '목표가 위예요';
    msg.append(KX.el('b', null, '지금 가격은 ' + where), KX.el('span', null, '매수가까지 ' + KX.pct(g(en)) + ' · 목표가까지 ' + KX.pct(g(tp)) + ' · 손절가까지 ' + KX.pct(g(st))));
    wrap.append(msg);
  }
  return wrap;
};

KX.SCOL = { buy: 'var(--rise)', near: '#f59e0b', hot: '#7c3aed', wait: 'var(--color-fg-muted)', na: 'var(--line)' };
dash.draw('sigpick', (el) => {
  const ss = KX.rows('signals'); if (!ss) { el.replaceChildren(); return; }
  if (!KX.st.sig || !ss.some((s) => s.ticker === KX.st.sig)) KX.st.sig = (ss.find((s) => s.sig === 'buy') || ss.find((s) => s.entry != null) || ss[0]).ticker;
  const go = (t) => { KX.st.sig = t; dash.draw('sigpick'); dash.draw('sigdetail'); const sh = document.getElementById('sig-one'); if (sh) sh.scrollTop = 0; };
  const wrap = KX.el('div', 'sfind');
  const q = KX.el('div', 'q');
  const inp = KX.el('input', null, null, { type: 'search', placeholder: 'ETF 검색 (예: 반도체, 배당, 360750)', 'aria-label': 'ETF 검색', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'sig-res' });
  const res = KX.el('div', 'res', null, { id: 'sig-res', role: 'listbox' }); res.hidden = true;
  const norm = (v) => String(v || '').toLowerCase().replace(/\s+/g, '');
  let hits = [], on = 0;
  const paint = () => {
    const v = norm(inp.value);
    if (!v) { res.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
    hits = ss.filter((x) => norm(x.name).includes(v) || String(x.ticker).includes(v)).slice(0, 12); on = 0;
    res.replaceChildren(...(hits.length ? hits.map((x, i) => { const bt = KX.el('button', i === on ? 'on' : null, null, { type: 'button', role: 'option' });
      bt.append(KX.el('span', 'bd s-' + x.sig, x.label), KX.el('span', null, x.name), KX.el('span', 'cd', x.ticker));
      bt.addEventListener('mousedown', (ev) => { ev.preventDefault(); go(x.ticker); }); return bt; }) : [KX.el('div', 'none', '찾는 ETF가 없어요. 이름 일부만 입력해 보세요.')]));
    res.hidden = false; inp.setAttribute('aria-expanded', 'true');
  };
  inp.addEventListener('input', paint);
  inp.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { if (!hits.length) return; ev.preventDefault(); on = (on + (ev.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; [...res.children].forEach((c, i) => c.classList.toggle('on', i === on)); }
    else if (ev.key === 'Enter' && hits.length) { ev.preventDefault(); go(hits[on].ticker); }
    else if (ev.key === 'Escape') { inp.value = ''; paint(); }
  });
  inp.addEventListener('blur', () => setTimeout(() => { res.hidden = true; }, 150));
  q.append(inp, res);
  const sel = KX.el('select', 'pick', null, { 'aria-label': 'ETF 목록에서 고르기' });
  [['buy', '매수 신호'], ['near', '매수 근접'], ['hot', '과열'], ['wait', '관망'], ['na', '시그널 제외']].forEach(([k, t]) => {
    const g = ss.filter((x) => x.sig === k); if (!g.length) return;
    const og = KX.el('optgroup', null, null, { label: t + ' (' + g.length + ')' });
    g.forEach((x) => { const o = KX.el('option', null, x.name, { value: x.ticker }); if (x.ticker === KX.st.sig) o.selected = true; og.append(o); });
    sel.append(og); });
  sel.addEventListener('change', () => go(sel.value));
  wrap.append(q, sel);
  el.replaceChildren(wrap);
});

dash.draw('sigcount', (el) => { const ss = KX.rows('signals'); el.textContent = ss ? 'ETF ' + ss.length + '개를' : ''; });

// ---- 순위 배지: 시그널 랭킹 6개 기준에서 10위 안이면 표시
KX.rankMap = () => {
  const ss = KX.rows('signals') || [], es = KX.rows('etfs') || [];
  const c = KX._rk; if (c && c.ss === ss && Date.now() - c.t < 4000) return c.m;
  const em = new Map(es.map((e) => [e.ticker, e])), m = new Map();
  Object.entries(KX.RANKS).forEach(([k, R]) => {
    ss.filter((s) => s.sig !== 'na' && R.pick(s, em.get(s.ticker))).sort((a, b) => R.sort(a, b, em.get(a.ticker), em.get(b.ticker))).slice(0, 10)
      .forEach((s, i) => { if (!m.has(s.ticker)) m.set(s.ticker, []); m.get(s.ticker).push({ k, head: R.head, pos: i + 1 }); });
  });
  m.forEach((v) => v.sort((a, b) => a.pos - b.pos));
  KX._rk = { ss, t: Date.now(), m }; return m;
};
KX.rankBadges = (t, max, lim) => { const r = (KX.rankMap().get(t) || []).filter((x) => x.pos <= (lim || 10)).slice(0, max || 3); if (!r.length) return null;
  const w = KX.el('span', 'rkb');
  r.forEach((x) => { const b = KX.el('button', 'rb' + (x.pos <= 3 ? ' gold' : ''), null, { type: 'button', title: '시그널 랭킹 · ' + x.head + ' 기준 ' + x.pos + '위 (누르면 랭킹으로 이동)' });
    b.append(KX.el('i', null, String(x.pos)), x.head + ' ' + x.pos + '위');
    b.addEventListener('click', (ev) => { ev.stopPropagation(); KX.goRank(x.k); }); w.append(b); });
  return w; };
KX.goRank = (k) => { document.querySelectorAll('.bsheet:not([hidden]) [data-close]').forEach((b) => b.click()); KX.show('signals', true);
  const b = document.querySelector('.kx [data-rk="' + k + '"]'); if (b) { b.click(); setTimeout(() => b.closest('.box')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); } };

// ---- ETF 상세: ETF 찾기·시그널 두 화면이 같은 구성
KX.DTABS = [['sum', '한눈에'], ['chart', '차트'], ['info', 'ETF 정보'], ['bt', '가상 매매']];
KX.etfView = (el, t, redraw) => {
  const es = KX.rows('etfs') || [], ss = KX.rows('signals') || [];
  const e = es.find((x) => x.ticker === t) || {}, s = ss.find((x) => x.ticker === t) || {};
  const nm = e.name || s.name || t, has = s.entry != null;
  const h = (KX.rows('pf_holdings') || []).find((x) => x.ticker === t);
  const w = 'ticker=' + encodeURIComponent(t);
  const me = (f, v, c, tag) => KX.el(tag || 'span', c || null, v, { 'data-source': 'etfs', 'data-field': f, 'data-where': w });
  const ms = (f, v, c, tag) => KX.el(tag || 'span', c || null, v, { 'data-source': 'signals', 'data-field': f, 'data-where': w });
  el.replaceChildren();
  const v = KX.el('div', 'dv');
  // 1) 머리: 이름 · 시그널 · 태그/순위 · 가격 · 한 줄 설명
  const hd = KX.el('div', 'dv-hd');
  const r1 = KX.el('div', 'dv-r1'); r1.append(KX.el('h3', 'dv-nm', nm)); if (s.label) r1.append(KX.el('span', 'bd s-' + s.sig, s.label)); hd.append(r1);
  const r2 = KX.el('div', 'dv-tags'); r2.append(KX.el('span', 'tag', t)); if (e.group) r2.append(KX.el('span', 'tag', e.group));
  const rb = KX.rankBadges(t); if (rb) r2.append(rb); hd.append(r2);
  const c = e.close ?? s.close;
  const r3 = KX.el('div', 'dv-px'); r3.append(me('close', KX.won(c), 'px')); if (e.chg_pct != null) r3.append(me('chg_pct', KX.pct(e.chg_pct, 2), 'chg ' + KX.cls(e.chg_pct))); r3.append(KX.stampEl('px')); hd.append(r3);
  if (e.info_easy) hd.append(me('info_easy', e.info_easy, 'dv-easy', 'p'));
  v.append(hd);
  // 2) 탭
  const tabs = KX.DTABS.filter(([k]) => k !== 'bt' || has);
  if (!tabs.some(([k]) => k === KX.st.dtab)) KX.st.dtab = 'sum';
  const tb = KX.el('div', 'dv-tabs', null, { role: 'tablist', 'aria-label': nm + ' 상세 보기' });
  tabs.forEach(([k, lb]) => { const b = KX.el('button', null, lb, { type: 'button', role: 'tab', 'aria-selected': KX.st.dtab === k ? 'true' : 'false' });
    b.addEventListener('click', () => { KX.st.dtab = k; redraw(); }); tb.append(b); });
  v.append(tb);
  const body = KX.el('div', 'dv-body', null, { role: 'tabpanel' }); v.append(body);
  const sec = (title, note) => { const d = KX.el('section', 'dv-sec'); const hh = KX.el('div', 'dv-h'); hh.append(KX.el('h4', null, title)); if (note) hh.append(KX.el('span', null, note)); d.append(hh); body.append(d); return d; };
  const tiles = (arr, cols) => { const g = KX.el('div', 'dv-tiles' + (cols ? ' c' + cols : ''));
    arr.forEach(([k, val, sub, cl, f, src]) => { const d = KX.el('div', 'dt'); d.append(KX.el('span', 'k', k));
      d.append(f ? (src === 's' ? ms : me)(f, val, 'v ' + (cl || ''), 'b') : KX.el('b', 'v ' + (cl || ''), val)); if (sub) d.append(KX.el('span', 's', sub)); g.append(d); });
    return g; };
  const tab = KX.st.dtab;
  if (tab === 'sum') {
    if (has) {
      const a = sec('매매 기준', '오늘 종가로 계산한 가격이에요');
      a.append(tiles([['매수가', KX.n(s.entry), (s.entry_basis || '') + ' · ' + KX.pct(s.gap_pct), 'rise', 'entry', 's'],
        ['손절가', KX.n(s.stop), '지금보다 ' + KX.pct(s.stop_pct), 'fall', 'stop', 's'], ['목표가', KX.n(s.tp), '지금보다 ' + KX.pct(s.tp_pct), 'ok', 'tp', 's']], 3));
      const ld = KX.el('div', 'dv-lad'); ld.append(KX.ladder(s, true)); a.append(ld);
      const wy = KX.el('p', 'dv-why'); wy.append(KX.el('b', null, '왜 이 신호?'), ' ', ms('why', s.why)); a.append(wy);
    } else if (s.why || s.label) { const a = sec('매매 기준'); a.append(KX.el('p', 'dv-why', s.why || '금리형 ETF는 현금 대기용이라 매매 시그널을 내지 않아요.')); }
    if (h) { const a = sec('내 포트폴리오'); const p = KX.el('p', 'dv-mine');
      if (h.qty) p.append(KX.n(h.qty) + '주 보유 · 평균 ' + KX.n(h.avg) + '원 · ', KX.el('b', KX.cls(h.ret_pct), KX.pct(h.ret_pct, 2)), ' · ', KX.el('span', null, h.action, { 'data-source': 'pf_holdings', 'data-field': 'action', 'data-where': w }));
      else p.append('목표 비중 ' + h.target_pct + '% · ', KX.el('span', null, h.action, { 'data-source': 'pf_holdings', 'data-field': 'action', 'data-where': w }));
      a.append(p); }
    const k = sec('핵심 숫자');
    const pos = e.pos52 ?? s.pos52;
    const arr = [['1년 수익률', KX.pct(e.r1y), null, KX.cls(e.r1y), 'r1y'], ['3년 수익률', KX.pct(e.r3y), null, KX.cls(e.r3y), 'r3y'],
      ['총보수', e.fee == null ? '확인 필요' : e.fee + '%', '1년에 떼는 비용', null, 'fee'], ['52주 위치', pos == null ? '—' : Math.round(pos) + '%', '0% 최저 · 100% 최고', null, 'pos52'],
      ['변동성', e.vol_1y == null ? '—' : e.vol_1y + '%', '1년 기준', null, 'vol_1y'], ['최대 낙폭', KX.pct(e.mdd_3y), '3년 중 가장 크게 빠진 폭', 'fall', 'mdd_3y']];
    if (has) arr.push(['목표 먼저 닿을 확률', s.p_tp == null ? '—' : s.p_tp + '%', '60거래일 시뮬레이션', null, 'p_tp', 's'], ['과거 규칙 승률', s.bt_win == null ? '—' : s.bt_win + '%', s.bt_trades ? '3년 ' + s.bt_trades + '회 매매' : '매매 없음', null, 'bt_win', 's']);
    else arr.push(['거래대금', e.turnover_eok == null ? '—' : d3.format(',.0f')(e.turnover_eok) + '억', '하루 평균', null, 'turnover_eok'], ['상장 기간', e.years == null ? '—' : e.years + '년', null, null, 'years']);
    k.append(tiles(arr, 4));
    const nx = KX.el('div', 'dv-next'); [['chart', '차트 보기'], ['info', '구성종목·뉴스 보기'], ...(has ? [['bt', '과거 가상 매매 보기']] : [])].forEach(([kk, lb]) => {
      const b = KX.el('button', null, lb + ' →', { type: 'button' }); b.addEventListener('click', () => { KX.st.dtab = kk; redraw(); }); nx.append(b); });
    body.append(nx);
  } else if (tab === 'chart') {
    const dd = KX.arr(s.daily), hist = KX.arr(e.hist);
    const opts = [...(dd.length > 1 ? [['d', '6개월 일봉']] : []), ...(hist.length > 1 ? [[52, '1년'], [156, '3년']] : [])];
    const a = sec('가격 차트', null);
    if (!opts.length) { a.append(KX.el('p', 'dv-empty', '이 ETF는 차트 데이터가 없어요.')); }
    else {
      if (!opts.some(([kk]) => kk === KX.st.crange)) KX.st.crange = opts[0][0];
      const sg = KX.el('div', 'seg', null, { role: 'group', 'aria-label': '차트 기간' });
      opts.forEach(([kk, lb]) => { const b = KX.el('button', null, lb, { type: 'button', 'aria-pressed': KX.st.crange === kk ? 'true' : 'false' }); b.addEventListener('click', () => { KX.st.crange = kk; redraw(); }); sg.append(b); });
      a.querySelector('.dv-h').append(sg);
      const daily = KX.st.crange === 'd';
      const lg = KX.el('div', 'legend');
      (daily ? [['종가', 'var(--color-fg)'], ['20일선', '#f59e0b'], ['60일선', '#0ea5a4'], ...(has ? [['매수가', 'var(--rise)'], ['손절가', 'var(--fall)'], ['목표가', 'var(--color-ok)']] : [])] : [['주간 종가', 'var(--color-fg)']])
        .forEach(([tt, cc]) => { const sp = KX.el('span'); const i = KX.el('i'); i.style.background = cc; sp.append(i, tt); lg.append(sp); });
      const ch = KX.el('div', 'chart', null, { role: 'img', 'aria-label': nm + (daily ? ' 최근 120거래일 종가와 이동평균' : ' 주간 종가 추이') });
      a.append(lg, ch);
      const fact = [['20일선', KX.n(s.ma20)], ['60일선', KX.n(s.ma60)], ['120일선', KX.n(s.ma120)], ['52주 최고', KX.n(e.high52)], ['52주 최저', KX.n(e.low52)], ['RSI(14)', s.rsi == null ? '—' : d3.format('.0f')(s.rsi)]];
      const b = sec('차트 속 숫자', s.trend || null); b.append(tiles(fact.map(([kk, vv]) => [kk, vv]), 3));
      const pts = daily ? dd.map((d) => ({ date: d3.utcParse('%Y-%m-%d')(d[0]), c: +d[1], a: +d[2], b: +d[3] }))
        : hist.slice(-KX.st.crange).map((d) => ({ date: d3.utcParse('%Y-%m-%d')(d[0]), c: +d[1] }));
      requestAnimationFrame(() => KX.dvChart(ch, pts, daily, has ? s : null));
    }
  } else if (tab === 'info') {
    const ab = KX.about(e, { bare: true });
    if (ab) body.append(ab); else body.append(KX.el('p', 'dv-empty', '이 ETF의 운용 정보는 아직 불러오지 못했어요.'));
  } else if (tab === 'bt') {
    const lg2 = KX.arr(s.bt_log), done = lg2.filter((r) => r[2]), wins = done.filter((r) => r[6] > 0).length;
    const a = sec('3년 가상 매매', (s.bt_since || '') + '부터 같은 규칙으로 사고팔았다면');
    if (!lg2.length) a.append(KX.el('p', 'dv-empty', '최근 3년 동안 이 규칙으로는 매수 신호가 없었어요.'));
    else {
      const comp = done.reduce((q, r) => q * (1 + r[6] / 100), 1);
      a.append(tiles([['매매', done.length + '회'], ['승률', done.length ? Math.round(wins / done.length * 100) + '%' : '—'], ['규칙 누적', KX.pct((comp - 1) * 100), null, KX.cls(comp - 1)], ['그냥 보유', s.bt_buyhold == null ? '—' : KX.pct(s.bt_buyhold), null, KX.cls(s.bt_buyhold)]], 4));
      { const hh = KX.arr(e && e.hist);
        if (hh.length > 1) {
          const bh = KX.el('div', 'dv-sub', '차트로 보는 매수·매도');
          const lgb = KX.el('div', 'legend bt-lg');
          [['▲', '매수', 'var(--rise)'], ['▼', '매도', 'var(--fall)']].forEach(([sy, tt, cc]) => { const sp = KX.el('span'); const i = KX.el('b', 'tri', sy); i.style.color = cc; sp.append(i, ' ' + tt); lgb.append(sp); });
          const sgb = KX.el('div', 'seg bt-seg', null, { role: 'group', 'aria-label': '차트 구간' });
          lgb.append(sgb);
          const chb = KX.el('div', 'chart', null, { role: 'img', 'aria-label': (s.name || '') + ' 3년 주간 종가와 가상 매수·매도 시점' });
          a.append(bh, lgb, chb, KX.el('p', 'dv-note bt-hint', '구간 버튼으로 확대하고, 차트를 옆으로 끌어서 옮겨 보세요. PC에서는 마우스 휠로도 확대돼요.'));
          requestAnimationFrame(() => KX.btChart(chb, hh, lg2, sgb));
        } }
      const tw = KX.el('div', 'tw dv-tbl'); const tt = KX.el('table'); const th = KX.el('thead'); const tr0 = KX.el('tr');
      ['매수일', '매수가', '매도일', '매도가', '보유', '결과', '수익률'].forEach((x) => tr0.append(KX.el('th', null, x))); th.append(tr0); tt.append(th);
      const tbd = KX.el('tbody');
      [...lg2].reverse().forEach((r) => { const tr = KX.el('tr');
        tr.append(KX.el('td', null, r[0]), KX.el('td', null, KX.n(r[1])), KX.el('td', null, r[2] || '보유 중'), KX.el('td', null, KX.n(r[3]) + (r[2] ? '' : ' (현재)')), KX.el('td', null, r[4] + '일'));
        const rs = KX.el('td'); rs.append(KX.el('span', 'bd ' + (r[5] === '익절' ? 's-buy' : r[5] === '손절' ? 's-sell' : 's-wait'), r[5])); tr.append(rs);
        tr.append(KX.el('td', KX.cls(r[6]), KX.pct(r[6], 2))); tbd.append(tr); });
      tt.append(tbd); tw.append(tt); a.append(tw);
    }
    a.append(KX.el('p', 'dv-note', '매수 신호가 뜬 날 종가에 사고, 종가가 손절가 아래면 손절, 목표가에 닿으면 익절한 기록이에요. 수수료 반영, 세금 제외. 과거 성적이라 앞으로를 보장하지 않아요.'));
  }
  el.append(v);
};
KX.btChart = (ch, hh, lg, seg) => {
  const P = d3.utcParse('%Y-%m-%d'), F = d3.format(','), FD = d3.utcFormat('%Y.%m.%d');
  const pts = hh.map((d) => ({ date: P(d[0]), c: +d[1] })).filter((p) => p.date && !isNaN(p.c));
  const mk = [];
  lg.forEach((r) => { const b = P(r[0]); if (b) mk.push({ d: b, p: +r[1], buy: true, txt: '매수 ' + FD(b) + ' · ' + F(+r[1]) + '원' });
    const s = r[2] ? P(r[2]) : null; if (s) mk.push({ d: s, p: +r[3], buy: false, txt: '매도 ' + FD(s) + ' · ' + F(+r[3]) + '원 (' + (+r[6] > 0 ? '+' : '') + (+r[6]).toFixed(1) + '%)' }); });
  const W = ch.clientWidth || 560, H = 300, m = { l: 8, r: 60, t: 16, b: 24 };
  const x0 = d3.scaleUtc().domain(d3.extent(pts.map((p) => p.date).concat(mk.map((k) => k.d)))).range([m.l, W - m.r]);
  let x = x0.copy();
  const y = d3.scaleLinear().range([H - m.b, m.t]);
  const svg = d3.select(ch).append('svg').attr('width', W).attr('height', H);
  const cid = 'btc' + Math.random().toString(36).slice(2);
  svg.append('clipPath').attr('id', cid).append('rect').attr('x', m.l).attr('y', 0).attr('width', W - m.l - m.r).attr('height', H - m.b + 2);
  const gx = svg.append('g').attr('transform', 'translate(0,' + (H - m.b) + ')');
  const gy = svg.append('g').attr('transform', 'translate(' + (W - m.r) + ',0)');
  const plot = svg.append('g').attr('clip-path', 'url(#' + cid + ')');
  const path = plot.append('path').style('fill', 'none').style('stroke', 'var(--color-fg)').style('stroke-width', 1.8);
  const tg = plot.append('g');
  const tri = (k) => { const s = 7; return k.buy ? `M0,3l${-s},${s * 1.6}h${2 * s}z` : `M0,-3l${-s},${-s * 1.6}h${2 * s}z`; };
  const ms = tg.selectAll('path').data(mk).join('path').attr('d', tri).style('fill', (k) => k.buy ? 'var(--rise)' : 'var(--fall)').style('stroke', '#fff').style('stroke-width', 1.2);
  ms.append('title').text((k) => k.txt);
  const tip = d3.select(ch).append('div').attr('class', 'tip').style('display', 'none');
  const dot = plot.append('circle').attr('r', 4).style('fill', 'var(--color-fg)').style('display', 'none');
  const draw = () => {
    const [a, b] = x.domain(), vis = pts.filter((p) => p.date >= a && p.date <= b), vm = mk.filter((k) => k.d >= a && k.d <= b);
    const vals = vis.map((p) => p.c).concat(vm.map((k) => k.p));
    y.domain(vals.length ? d3.extent(vals) : d3.extent(pts, (p) => p.c)).nice();
    const span = (b - a) / 864e5;
    gx.call(d3.axisBottom(x).ticks(Math.max(2, Math.floor(W / 110))).tickFormat(d3.utcFormat(span < 200 ? '%m.%d' : '%y.%m'))).call((g) => g.select('.domain').style('stroke', 'var(--cds-chart-axis)')).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-axis)'));
    gy.call(d3.axisRight(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((t) => F(t))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
    path.attr('d', d3.line().x((p) => x(p.date)).y((p) => y(p.c))(pts));
    ms.attr('transform', (k) => 'translate(' + x(k.d) + ',' + y(k.p) + ')');
  };
  const zoom = d3.zoom().scaleExtent([1, 16]).extent([[m.l, 0], [W - m.r, H]]).translateExtent([[m.l, 0], [W - m.r, H]])
    .on('zoom', (ev) => { x = ev.transform.rescaleX(x0); draw(); setSeg(null); });
  const ov = svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', Math.max(0, W - m.l - m.r)).attr('height', H - m.t - m.b).style('fill', 'transparent').style('cursor', 'grab');
  ov.call(zoom).style('touch-action', 'pan-y').on('dblclick.zoom', null);
  ov.on('pointermove', (ev) => { const [mx, my] = d3.pointer(ev, ch); const dt = x.invert(mx);
      const p = pts.reduce((q, r) => Math.abs(r.date - dt) < Math.abs(q.date - dt) ? r : q);
      const px = (x.invert(m.l + 8) - x.invert(m.l));
      const k = mk.filter((k) => Math.abs(k.d - dt) < px).sort((u, v) => Math.abs(u.d - dt) - Math.abs(v.d - dt))[0];
      dot.style('display', null).attr('cx', x(p.date)).attr('cy', y(p.c));
      tip.style('display', null).style('left', Math.max(0, Math.min(mx + 10, W - 220)) + 'px').style('top', Math.max(0, my - 36) + 'px').text(k ? (k.buy ? '▲ ' : '▼ ') + k.txt : FD(p.date) + '  종가 ' + F(p.c)); })
    .on('pointerleave', () => { tip.style('display', 'none'); dot.style('display', 'none'); });
  const end = x0.domain()[1], st = x0.domain()[0];
  const R = [['3개월', 91], ['6개월', 182], ['1년', 365], ['전체', 0]];
  const btns = [];
  const go = (days) => { const a = days ? new Date(Math.max(+st, end - days * 864e5)) : st;
    const k = (W - m.r - m.l) / (x0(end) - x0(a));
    ov.transition().duration(350).call(zoom.transform, d3.zoomIdentity.translate(m.l - k * x0(a), 0).scale(k)); };
  const setSeg = (d) => btns.forEach(([b, dd]) => b.setAttribute('aria-pressed', d === dd ? 'true' : 'false'));
  if (seg) R.forEach(([lb, dd]) => { const b = KX.el('button', null, lb, { type: 'button', 'aria-pressed': dd === 0 ? 'true' : 'false' });
    b.addEventListener('click', () => { go(dd); setTimeout(() => setSeg(dd), 400); }); btns.push([b, dd]); seg.append(b); });
  draw();
};
KX.dvChart = (ch, pts, daily, s) => {
  const W = ch.clientWidth || 560, H = 260, m = { l: 8, r: 60, t: 10, b: 24 };
  const vals = pts.flatMap((p) => daily ? [p.c, p.a, p.b] : [p.c]).concat(s && daily ? [s.entry, s.stop, s.tp].filter((x) => x != null).map(Number) : []);
  const x = d3.scaleUtc().domain(d3.extent(pts, (p) => p.date)).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain(d3.extent(vals)).nice().range([H - m.b, m.t]);
  const svg = d3.select(ch).append('svg').attr('width', W).attr('height', H);
  svg.append('g').attr('transform', 'translate(0,' + (H - m.b) + ')').call(d3.axisBottom(x).ticks(Math.max(2, Math.floor(W / 110))).tickFormat(d3.utcFormat(daily ? '%m.%d' : '%y.%m'))).call((g) => g.select('.domain').style('stroke', 'var(--cds-chart-axis)')).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-axis)'));
  svg.append('g').attr('transform', 'translate(' + (W - m.r) + ',0)').call(d3.axisRight(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((tt) => d3.format(',')(tt))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').style('stroke', 'var(--cds-chart-grid)'));
  const ln = (f, col, wd) => svg.append('path').datum(pts.filter((p) => !isNaN(p[f]))).attr('d', d3.line().x((p) => x(p.date)).y((p) => y(p[f]))).style('fill', 'none').style('stroke', col).style('stroke-width', wd);
  if (daily) { ln('b', '#0ea5a4', 1.3); ln('a', '#f59e0b', 1.3); }
  else svg.append('path').datum(pts).attr('d', d3.area().x((p) => x(p.date)).y0(H - m.b).y1((p) => y(p.c))).style('fill', 'var(--color-fg)').style('opacity', 0.05);
  ln('c', 'var(--color-fg)', 2);
  if (s && daily) [[s.entry, 'var(--rise)', '매수'], [s.stop, 'var(--fall)', '손절'], [s.tp, 'var(--color-ok)', '목표']].forEach(([vv, col, lb]) => { if (vv == null) return;
    svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(vv)).attr('y2', y(vv)).style('stroke', col).style('stroke-width', 1.4).style('stroke-dasharray', '5 4');
    svg.append('text').attr('x', m.l + 4).attr('y', y(vv) - 4).text(lb).style('fill', col).style('font-size', '11px').style('font-weight', 700); });
  const tip = d3.select(ch).append('div').attr('class', 'tip').style('display', 'none');
  const dot = svg.append('circle').attr('r', 4).style('fill', 'var(--color-fg)').style('display', 'none');
  svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', Math.max(0, W - m.l - m.r)).attr('height', H - m.t - m.b).style('fill', 'transparent')
    .on('pointermove', (ev) => { const [mx, my] = d3.pointer(ev, ch); const dt = x.invert(mx); const p = pts.reduce((q, r) => Math.abs(r.date - dt) < Math.abs(q.date - dt) ? r : q);
      dot.style('display', null).attr('cx', x(p.date)).attr('cy', y(p.c));
      tip.style('display', null).style('left', Math.max(0, Math.min(mx + 10, W - 200)) + 'px').style('top', Math.max(0, my - 36) + 'px').text(d3.utcFormat(daily ? '%m.%d' : '%Y.%m.%d')(p.date) + '  종가 ' + d3.format(',')(p.c) + (daily ? ' · 20일선 ' + d3.format(',')(p.a) : '')); })
    .on('pointerleave', () => { tip.style('display', 'none'); dot.style('display', 'none'); });
};

dash.draw('sigdetail', (el) => {
  const ss = KX.rows('signals');
  if (!ss) { el.textContent = KX.failed('signals') ? '시그널을 불러오지 못했어요' : '—'; return; }
  const s = ss.find((x) => x.ticker === KX.st.sig) || ss[0];
  KX.etfView(el, s.ticker, () => dash.draw('sigdetail'));
});

KX.RANKS = {
  win: { head: '과거 승률', desc: '같은 규칙으로 최근 3년간 5번 이상 매매한 ETF 중 이긴 비율이 높은 순이에요. 과거 성적이라 앞으로를 보장하진 않아요.',
    pick: (s) => s.bt_win != null && s.bt_trades >= 5, sort: (a, b) => b.bt_win - a.bt_win || b.bt_total - a.bt_total,
    val: (s) => [s.bt_win + '%', ''], sub: (s) => s.bt_trades + '회 · 매매당 ' + KX.pct(s.bt_avg, 1) },
  r1m: { head: '1개월 수익률', desc: '최근 한 달 동안 가장 많이 오른 순이에요.',
    pick: (s, e) => e && e.r1m != null, sort: (a, b, ea, eb) => eb.r1m - ea.r1m,
    val: (s, e) => [KX.pct(e.r1m), KX.cls(e.r1m)], sub: (s, e) => '3개월 ' + KX.pct(e.r3m) + ' · 1년 ' + KX.pct(e.r1y) },
  total: { head: '3년 규칙 수익', desc: '이 규칙대로 3년간 사고팔았다면 쌓였을 수익률 순이에요. 그냥 들고 있었을 때와 같이 보세요.',
    pick: (s) => s.bt_total != null && s.bt_trades > 0, sort: (a, b) => b.bt_total - a.bt_total,
    val: (s) => [KX.pct(s.bt_total), KX.cls(s.bt_total)], sub: (s) => '그냥 보유 ' + KX.pct(s.bt_buyhold) },
  near: { head: '매수가까지', desc: '현재가가 매수가에 가까운 순이에요. 곧 살 자리가 올 수 있는 ETF예요.',
    pick: (s) => s.entry != null && s.gap_pct != null, sort: (a, b) => Math.abs(a.gap_pct) - Math.abs(b.gap_pct),
    val: (s) => [KX.pct(s.gap_pct), ''], sub: (s) => '매수가 ' + KX.n(s.entry) + ' · ' + (s.entry_basis || '') },
  rr: { head: '손익비', desc: '지금 가격 기준으로 목표가까지 오를 폭이 손절가까지 내릴 폭의 몇 배인지예요. 클수록 잃을 수 있는 것보다 얻을 수 있는 게 커요.',
    pick: (s) => s.tp_pct != null && s.stop_pct < 0, sort: (a, b) => (b.tp_pct / -b.stop_pct) - (a.tp_pct / -a.stop_pct),
    val: (s) => [(s.tp_pct / -s.stop_pct).toFixed(1) + '배', ''], sub: (s) => '목표 ' + KX.pct(s.tp_pct) + ' · 손절 ' + KX.pct(s.stop_pct) },
  low: { head: '52주 위치', desc: '1년 최저가(0%)와 최고가(100%) 사이 어디쯤인지예요. 낮을수록 많이 빠진 상태예요.',
    pick: (s, e) => e && e.pos52 != null, sort: (a, b, ea, eb) => ea.pos52 - eb.pos52,
    val: (s, e) => [Math.round(e.pos52) + '%', ''], sub: (s, e) => '1년 ' + KX.pct(e.r1y) + ' · 최대 낙폭 ' + KX.pct(e.mdd_3y) },
};
dash.draw('rkdesc', (el) => { el.textContent = (KX.RANKS[KX.st.rk] || KX.RANKS.win).desc; });
dash.draw('rkhead', (el) => { el.textContent = (KX.RANKS[KX.st.rk] || KX.RANKS.win).head; });
dash.draw('sigrank', (tb) => {
  const ss = KX.rows('signals'); if (!ss) { tb.replaceChildren(); return; }
  const em = new Map((KX.rows('etfs') || []).map((e) => [e.ticker, e]));
  const R = KX.RANKS[KX.st.rk] || KX.RANKS.win;
  const list = ss.filter((s) => s.sig !== 'na' && R.pick(s, em.get(s.ticker)))
    .sort((a, b) => R.sort(a, b, em.get(a.ticker), em.get(b.ticker))).slice(0, 30);
  if (!list.length) { const tr = KX.el('tr'); const td = KX.el('td', 'empty', '이 기준으로 볼 수 있는 ETF가 없어요.', { colspan: '5' }); td.style.textAlign = 'center'; tr.append(td); tb.replaceChildren(tr); return; }
  tb.replaceChildren(...list.map((s, i) => { const e = em.get(s.ticker);
    const tr = KX.el('tr', 'click', null, { tabindex: '0' });
    const n = KX.el('td'); n.append(KX.el('div', 'nm', s.name), KX.el('div', 'sub', (e && e.group) || s.trend || ''));
    const b = KX.el('td'); b.append(KX.el('span', 'bd s-' + s.sig, s.label));
    const [v, c] = R.val(s, e);
    tr.append(KX.el('td', 'rkno', String(i + 1)), n, b, KX.el('td', 'rkv ' + (c || ''), v), KX.el('td', 'rks', R.sub(s, e)));
    const open = () => KX.openSig(s.ticker);
    tr.addEventListener('click', open); tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') open(); });
    return tr; }));
});
dash.draw('sigtable', (tb) => {
  const ss = KX.rows('signals'); if (!ss) { tb.replaceChildren(); return; }
  const order = { buy: 0, near: 1, hot: 2, wait: 3, na: 4 };
  const list = ss.filter((s) => KX.st.sf === 'all' || s.sig === KX.st.sf).sort((a, b) => (order[a.sig] ?? 9) - (order[b.sig] ?? 9));
  if (!list.length) { const tr = KX.el('tr'); const td = KX.el('td', 'empty', '이 조건에 맞는 ETF가 오늘은 없어요.', { colspan: '9' }); td.style.textAlign = 'center'; tr.append(td); tb.replaceChildren(tr); return; }
  tb.replaceChildren(...list.map((s) => { const tr = KX.el('tr', 'click', null, { 'data-key': encodeURIComponent(s.ticker), tabindex: '0', id: 'sig-' + s.ticker });
    const n = KX.el('td'); const nmd = KX.el('div', 'nm', s.name); { const rb = KX.rankBadges(s.ticker, 1, 3); if (rb) nmd.append(rb); } n.append(nmd, KX.el('div', 'sub', (s.trend || '') + (s.rsi != null ? ' · RSI ' + d3.format('.0f')(s.rsi) : '')));
    const b = KX.el('td'); b.append(KX.el('span', 'bd s-' + s.sig, s.label));
    const lad = KX.el('td'); if (s.entry != null) lad.append(KX.ladder(s));
    const pc = (v, p) => { const td = KX.el('td'); td.append(KX.el('div', null, KX.n(v))); if (p != null) td.append(KX.el('div', 'sub', KX.pct(p))); return td; };
    tr.append(n, b, KX.el('td', null, KX.n(s.close)), lad, pc(s.entry, s.gap_pct), pc(s.stop, s.stop_pct), pc(s.tp, s.tp_pct), KX.el('td', 'why', s.why),
      KX.el('td', null, s.bt_win == null ? '—' : s.bt_win + '% (' + s.bt_trades + '회)'));
    const open = () => KX.openSig(s.ticker);
    tr.addEventListener('click', open); tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') open(); });
    return tr; }));
});

dash.draw('bttable', (tb) => {
  const d = KX.rows('backtest'); if (!d) { tb.replaceChildren(); return; }
  tb.replaceChildren(...d.map((r) => { const tr = KX.el('tr', null, null, { 'data-key': encodeURIComponent(r.ticker) });
    tr.append(KX.el('td', null, r.name), KX.el('td', null, r.trades + '회'), KX.el('td', null, r.win_rate == null ? '—' : r.win_rate + '%'), KX.el('td', KX.cls(r.avg), KX.pct(r.avg, 2)), KX.el('td', KX.cls(r.total), KX.pct(r.total)), KX.el('td', KX.cls(r.buyhold), KX.pct(r.buyhold)));
    return tr; }));
});
dash.draw('btnote', (el) => {
  const d = dash.data('btsum'); if (d.status !== 'ok' || !d.data || !d.data.length) { el.textContent = '—'; return; }
  const r = d.data[0];
  el.replaceChildren(r.total + '개 중 ', KX.el('b', null, r.beat + '개', { 'data-source': 'btsum', 'data-field': 'beat', 'data-row': '0' }), '에서 규칙 매매가 단순 보유보다 나았어요.');
});

dash.draw('periodth', (th) => { th.textContent = '수익률(' + KX.PLABEL[KX.st.p] + ')'; th.setAttribute('data-field', KX.st.p); });

dash.draw('ranks', (el) => {
  const es = KX.rows('etfs'); if (!es) { el.textContent = KX.failed('etfs') ? 'ETF 데이터를 불러오지 못했어요' : '—'; return; }
  const p = KX.st.p;
  const card = (title, list, f, fmt, cls) => { const c = KX.el('div', 'box rk'); c.append(KX.el('h3', null, title)); const ol = KX.el('ol');
    list.slice(0, 3).forEach((e, i) => { const li = KX.el('li'); li.append(KX.el('span', 'no', String(i + 1)), KX.el('span', null, e.name), KX.el('span', 'v ' + (cls ? KX.cls(e[f]) : ''), fmt(e[f]), { 'data-source': 'etfs', 'data-field': f, 'data-where': 'ticker=' + encodeURIComponent(e.ticker) })); ol.append(li); });
    c.append(ol); return c; };
  const has = es.filter((e) => e[p] != null);
  el.replaceChildren(
    card('수익률 상위 · ' + KX.PLABEL[p], [...has].sort((a, b) => b[p] - a[p]), p, (v) => KX.pct(v), true),
    card('거래대금 상위', [...es].sort((a, b) => b.turnover_eok - a.turnover_eok), 'turnover_eok', (v) => d3.format(',.0f')(v) + '억'),
    card('변동성 낮은 순', [...es].filter((e) => e.group !== '채권·금리' && e.vol_1y != null).sort((a, b) => a.vol_1y - b.vol_1y), 'vol_1y', (v) => v + '%'));
});

KX.ranked = () => { const es = KX.rows('etfs') || [], p = KX.st.p;
  return es.filter((e) => KX.st.g === '전체' || e.group === KX.st.g).sort((a, b) => (b[p] == null ? -1e9 : b[p]) - (a[p] == null ? -1e9 : a[p])); };
dash.draw('etftable', (tb) => {
  const es = KX.rows('etfs'), ss = KX.rows('signals') || []; if (!es) { tb.replaceChildren(); return; }
  const p = KX.st.p;
  const all = KX.ranked(), lim = KX.st.lim || 20, list = all.slice(0, lim);
  tb.replaceChildren(...list.map((e, ri) => { const s = ss.find((x) => x.ticker === e.ticker) || {};
    const tr = KX.el('tr', 'click' + (KX.st.sel === e.ticker ? ' sel' : ''), null, { 'data-key': encodeURIComponent(e.ticker), tabindex: '0', 'aria-label': e.name + ' 상세 보기' });
    const n = KX.el('td'); n.append(KX.el('span', 'nm', e.name), KX.el('span', 'cd', e.ticker)); { const rb = KX.rankBadges(e.ticker, 1, 3); if (rb) n.append(rb); } n.append(KX.el('div', 'sub', e.group + (e.index ? ' · ' + e.index : '')));
    const sg = KX.el('td'); if (s.label) sg.append(KX.el('span', 'bd s-' + s.sig, s.label, { 'data-source': 'signals', 'data-field': 'label', 'data-where': 'ticker=' + encodeURIComponent(e.ticker) }));
    tr.append(KX.el('td', 'rkno', e[p] == null ? '—' : String(ri + 1)), n, KX.el('td', null, KX.n(e.close)), KX.el('td', KX.cls(e.chg_pct), KX.pct(e.chg_pct, 2)),
      KX.el('td', KX.cls(e[p]), KX.pct(e[p]), { 'data-source': 'etfs', 'data-field': p, 'data-where': 'ticker=' + encodeURIComponent(e.ticker) }),
      KX.el('td', null, e.fee == null ? (e.core ? '확인 필요' : '—') : e.fee + '%'), KX.el('td', null, e.vol_1y + '%'), KX.el('td', null, d3.format(',.0f')(e.turnover_eok) + '억'), sg);
    const open = () => { KX.st.sel = e.ticker; dash.draw('detail'); dash.draw('etftable'); KX.sheet('etf-sheet'); };
    tr.addEventListener('click', open); tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') open(); });
    return tr; }));
  if (all.length > lim) { const tr = KX.el('tr', 'etf-more'); const td = KX.el('td', null, null, { colspan: '9' }); const bt = KX.el('button', null, '20개 더 보기 (' + lim + ' / ' + all.length + ')', { type: 'button' });
    bt.addEventListener('click', () => { KX.st.lim = lim + 20; dash.draw('etftable'); }); td.append(bt); tr.append(td); tb.append(tr); }
});

dash.draw('detail', (el) => {
  const es = KX.rows('etfs');
  if (!es || !es.length) { el.textContent = KX.failed('etfs') ? 'ETF 데이터를 불러오지 못했어요' : '—'; return; }
  const e = es.find((x) => x.ticker === KX.st.sel) || KX.ranked()[0] || es[0];
  KX.etfView(el, e.ticker, () => dash.draw('detail'));
});

dash.draw('events', (tb) => {
  const d = KX.rows('events'); if (!d) { tb.replaceChildren(); return; }
  tb.replaceChildren(...d.map((r) => { const tr = KX.el('tr'); const a = KX.el('td', null, r.event); a.style.textAlign = 'left'; a.style.whiteSpace = 'normal'; const b = KX.el('td', 'muted', r.why); b.style.textAlign = 'left'; b.style.whiteSpace = 'normal'; tr.append(KX.el('td', null, r.date), a, b); return tr; }));
});

const __DR="https://raw.githubusercontent.com/goodwonna/kokkok-live/main/data.json";const __loc=fetch('data.json?t='+Date.now()).then(r=>r.json());const __rem=__DR?Promise.race([fetch(__DR+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null),new Promise(z=>setTimeout(()=>z(null),6000))]).catch(()=>null):Promise.resolve(null);Promise.all([__loc.catch(()=>null),__rem]).then(([a,b])=>(b&&b.etfs&&(!a||(b._at||'')>(a._at||'')))?b:a).then(j=>{Object.assign(RAW,j);for(const n in draws){document.querySelectorAll('[data-draw="'+n+'"]').forEach(el=>{try{draws[n](el)}catch(e){__err.push(n+': '+e.message)}})}});
;(function(){
 const LIVE_URL = "https://raw.githubusercontent.com/goodwonna/kokkok-live/main/live.json";
 if (!LIVE_URL) return;
 let base = null, lastAt = '';
 const kst = () => new Date(Date.now() + 9 * 3600e3);
 const r1 = (v) => Math.round(v * 10) / 10;
 function redraw() {
  for (const k in calcs) calcs[k].v = null;
  const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('.sfind');
  for (const n in draws) { if (typing && n === 'sigpick') continue; document.querySelectorAll('[data-draw="' + n + '"]').forEach((el) => { try { draws[n](el); } catch (e) { __err.push(n + ': ' + e.message); } }); }
 }
 function badge(t) {
  let b = document.getElementById('live-badge');
  const host = document.querySelector('.mkt-l');
  if (!b && host) { b = document.createElement('span'); b.id = 'live-badge'; b.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin-left:8px;padding:3px 10px;border-radius:999px;background:#e5263b;color:#fff;font-size:12px;font-weight:700'; (host.querySelector('b') || host).append(b); }
  if (b) b.innerHTML = '<i style="width:7px;height:7px;border-radius:50%;background:#fff;display:inline-block"></i>실시간 ' + t;
 }
 function apply(j) {
  if (!j || !j.px || !j.at) return;
  const age = (Date.now() - Date.parse(j.at)) / 60000;
  if (!lastAt && !(age < 90)) return;            // 오늘 받은 적 없고 오래된 값이면 아침 값 그대로
  if (j.at === lastAt) { const k = age < 3 ? 'live' : 'delay'; if (k !== window.__liveKind) { window.__liveKind = k; redraw(); } return; }
  window.__liveKind = age < 3 ? 'live' : 'delay'; window.__live = j.at.slice(11, 16);
  lastAt = j.at;
  const P = j.px;
  if (!base) { base = {}; (RAW.etfs || []).forEach((e) => { base[e.ticker] = e.close; }); }
  (RAW.etfs || []).forEach((e) => { const p = P[e.ticker]; if (p == null || !base[e.ticker]) return; e.close = p; e.chg_pct = Math.round((p / base[e.ticker] - 1) * 10000) / 100; });
  (RAW.signals || []).forEach((s) => { const p = P[s.ticker]; if (p == null) return; s.close = p;
   if (s.entry != null) { s.gap_pct = r1((s.entry / p - 1) * 100); s.stop_pct = r1((s.stop / p - 1) * 100); s.tp_pct = r1((s.tp / p - 1) * 100); } });
  let hv = 0;
  (RAW.pf_holdings || []).forEach((h) => { const p = P[h.ticker]; if (p != null) { h.close = p; if (h.qty) { h.value = Math.round(h.qty * p); if (h.avg) { h.pnl = Math.round(h.qty * (p - h.avg)); h.ret_pct = Math.round((p / h.avg - 1) * 10000) / 100; } } } hv += h.value || 0; });
  const sm = (RAW.pf_summary || [])[0];
  if (sm && hv > 0) { sm.value = Math.round((sm.cash || 0) + hv); sm.ret_pct = Math.round((sm.value / sm.start - 1) * 10000) / 100; }
  redraw();
 }
 const m = /raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/[^/]+\/(.+)$/.exec(LIVE_URL);
 const API_URL = m ? 'https://api.github.com/repos/' + m[1] + '/' + m[2] + '/contents/' + m[3] : null;
 let apiOk = !!API_URL;
 function raw() { return fetch(LIVE_URL + '?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.ok ? r.json() : null); }
 function tick() {
   const p = apiOk ? fetch(API_URL, { cache: 'no-store', headers: { Accept: 'application/vnd.github.raw' } }).then((r) => { if (r.ok) return r.json(); if (r.status === 403 || r.status === 429) apiOk = false; return raw(); }).catch(() => raw()) : raw();
   p.then(apply).catch(() => {});
 }
 const wait = setInterval(() => { if (RAW.etfs) { clearInterval(wait); tick();
   setInterval(() => { const d = kst(), h = d.getUTCHours() * 60 + d.getUTCMinutes(), wd = d.getUTCDay(); if (wd >= 1 && wd <= 5 && h >= 539 && h <= 950) tick(); }, 75000); } }, 500);
})();
