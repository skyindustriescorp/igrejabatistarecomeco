// Igreja Batista Recomeço · interface. Sem dependências.
(() => {
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Seções da página inicial que têm endereço próprio (ex.: /ministerios). Cada uma tem um arquivo .html na raiz.
  const SECOES = ['quem-somos', 'historia', 'valores', 'missao', 'celulas', 'ministerios', 'pastores', 'visite', 'horarios', 'avisos'];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- entrada do hero ---------- */
  const hero = $('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero?.classList.add('is-ready')));

  /* ---------- header: fundo ao rolar + parallax leve do logo + linha do tempo ---------- */
  const mark = $('.hero-mark');
  const tl = $('[data-timeline]');
  const tlItems = tl ? $$('.tl-item', tl) : [];
  let ticking = false;
  const frame = () => {
    const y = scrollY;
    doc.classList.toggle('is-scrolled', y > 24);
    if (mark && !reduced() && y < innerHeight * 1.2) mark.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
    if (tl) {
      const r = tl.getBoundingClientRect(), line = innerHeight * 0.6;
      const p = Math.max(0, Math.min(1, (line - r.top) / r.height));
      tl.style.setProperty('--p', p.toFixed(3));
      tlItems.forEach(li => li.classList.toggle('is-lit', li.getBoundingClientRect().top + 10 < line));
    }
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  frame();

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- menu celular (Origin Menu) ---------- */
  const toggle = $('.nav-toggle'), panel = $('#menu');
  const mqMobile = matchMedia('(max-width: 820px)');
  function setMenu(open, { focus = true } = {}) {
    if (!toggle) return;
    doc.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.label').textContent = open ? 'Fechar' : 'Menu';
    if (open && focus) panel.querySelector('a')?.focus({ preventScroll: true });
    if (!open && focus) toggle.focus({ preventScroll: true });
  }
  toggle?.addEventListener('click', () => setMenu(!doc.classList.contains('menu-open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && doc.classList.contains('menu-open')) setMenu(false); });
  document.addEventListener('click', e => { if (doc.classList.contains('menu-open') && !e.target.closest('.nav')) setMenu(false, { focus: false }); });
  panel?.addEventListener('click', e => { if (e.target.closest('a') && mqMobile.matches) setMenu(false, { focus: false }); });
  panel?.addEventListener('keydown', e => { // foco preso dentro do menu aberto
    if (e.key !== 'Tab' || !mqMobile.matches || !doc.classList.contains('menu-open')) return;
    const items = $$('a', panel), i = items.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); toggle.focus(); }
    else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); toggle.focus(); }
  });
  toggle?.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !doc.classList.contains('menu-open') || !mqMobile.matches) return;
    const items = $$('a', panel); e.preventDefault();
    (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
  });
  mqMobile.addEventListener?.('change', () => setMenu(false, { focus: false }));

  /* ---------- pílula do menu (Tab Pill Glide) + seção atual ---------- */
  const pill = $('.nav-pill');
  const links = panel ? $$('a:not(.btn)', panel) : [];
  let current = links.find(a => a.getAttribute('aria-current') === 'page') || null; // página atual (ex.: Mídia)
  const place = (a, instant) => {
    if (!pill) return;
    if (!a || mqMobile.matches) { pill.style.opacity = 0; return; }
    pill.style.transition = instant ? 'none' : '';
    pill.style.opacity = 1;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
    pill.classList.toggle('is-current', a === current);
  };
  const rest = () => current && current.offsetParent ? place(current) : pill && (pill.style.opacity = 0);
  links.forEach(a => { a.addEventListener('pointerenter', () => place(a)); a.addEventListener('focus', () => place(a)); });
  panel?.addEventListener('pointerleave', rest);
  panel?.addEventListener('focusout', e => { if (!panel.contains(e.relatedTarget)) rest(); });
  addEventListener('resize', rest, { passive: true });
  document.fonts?.ready.then(rest);
  if ('IntersectionObserver' in window) {
    const map = new Map(links.filter(a => SECOES.includes(a.getAttribute('href').slice(1))).map(a => [a.getAttribute('href').slice(1), a]));
    const secs = [...map.keys()].map(id => document.getElementById(id)).filter(Boolean);
    const vis = new Map();
    const spy = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target.id, e.isIntersecting));
      const id = secs.map(s => s.id).filter(i => vis.get(i)).pop();
      const next = id ? map.get(id) : null;
      if (next === current) return;
      links.forEach(a => { a.classList.toggle('is-current', a === next); next === a ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
      current = next;
      if (!panel.matches(':hover') && !panel.contains(document.activeElement)) rest();
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(s => spy.observe(s));
  }

  /* ---------- revelação no scroll ---------- */
  const onceIn = (els, cb, opts) => {
    if (!('IntersectionObserver' in window)) { els.forEach(cb); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); } }), opts);
    els.forEach(el => io.observe(el));
  };
  // atraso em cascata automático para itens irmãos de listas
  $$('.vlist, .timeline, .mlist').forEach(list => $$(':scope > .reveal', list).forEach((el, i) => el.style.setProperty('--i', i % 6)));
  onceIn($$('.reveal'), el => el.classList.add('in'), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  let sweep = 0; // rolagem rápida (End, barra) nunca deixa conteúdo escondido
  addEventListener('scroll', () => { clearTimeout(sweep); sweep = setTimeout(() => {
    $$('.reveal:not(.in), [data-letters]:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
  }, 140); }, { passive: true });

  /* ---------- palavra gigante, letra por letra ---------- */
  $$('[data-letters]').forEach(el => {
    const word = el.textContent.trim();
    el.setAttribute('aria-label', word);
    el.innerHTML = [...word].map((c, i) => `<span class="ch" aria-hidden="true" style="--c:${i}"><span>${c}</span></span>`).join('');
    onceIn([el], x => x.classList.add('in'), { threshold: .4 });
  });

  /* ---------- próximo culto (horário de Brasília) ---------- */
  const next = $('[data-next]'), slots = $$('.slot[data-day]');
  if (next && slots.length) {
    const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const nowBR = () => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).map(x => [x.type, x.value]));
      return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m: (+p.hour % 24) * 60 + +p.minute };
    };
    const update = () => {
      const { d, m } = nowBR(), now = d * 1440 + m;
      let best = null;
      slots.forEach(s => {
        const [h, mi] = s.dataset.time.split(':').map(Number);
        let t = +s.dataset.day * 1440 + h * 60 + mi;
        if (t <= now) t += 7 * 1440;
        const wait = t - now;
        if (!best || wait < best.wait) best = { s, wait, day: +s.dataset.day };
      });
      slots.forEach(s => { s.classList.toggle('is-next', s === best.s); s.toggleAttribute('data-badge', s === best.s); });
      const daysAhead = Math.floor((m + best.wait) / 1440);
      const when = daysAhead === 0 ? 'hoje' : daysAhead === 1 ? 'amanhã' : (best.day === 0 ? 'no domingo' : 'na ' + DAYS[best.day]);
      const hour = $('.slot-hour', best.s).textContent, what = $('.slot-what', best.s).textContent.toLowerCase();
      const name = what === 'oração' ? 'Culto de oração' : 'Próximo culto';
      best.s.dataset.badge = daysAhead === 0 ? 'Hoje' : daysAhead === 1 ? 'Amanhã' : 'Próximo';
      let txt = `${name}: ${when}, às ${hour}`;
      if (best.wait <= 120) txt = `${name} começa em ${best.wait} min (${hour})`;
      $('.next-txt', next).textContent = txt;
      next.classList.toggle('is-soon', daysAhead === 0);
    };
    update(); setInterval(update, 60000);
  }

  /* ---------- toast de confirmação ---------- */
  const toast = $('.toast'); let toastT = 0;
  const say = msg => {
    if (!toast) return;
    $('.toast-txt', toast).textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('is-on'), 2600);
  };

  /* ---------- copiar endereço ---------- */
  const copyText = async txt => {
    try { await navigator.clipboard.writeText(txt); return true; } catch (_) {
      const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select(); let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove(); return ok;
    }
  };
  $$('[data-copy]').forEach(b => {
    const label = $('.btn-label', b), orig = label.textContent; let t = 0;
    b.addEventListener('click', async () => {
      const ok = await copyText(b.dataset.copy);
      clearTimeout(t);
      if (ok) {
        b.classList.add('is-done'); label.textContent = 'Copiado';
        say('Endereço copiado');
        t = setTimeout(() => { b.classList.remove('is-done'); label.textContent = orig; }, 2400);
      } else {
        say('Não deu para copiar. O endereço é Rua Monodora, 378');
      }
    });
  });

  /* ---------- mapa só no clique ---------- */
  $$('[data-map]').forEach(box => {
    const btn = $('[data-map-load]', box);
    btn?.addEventListener('click', () => {
      if (box.querySelector('iframe')) return;
      btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Carregando mapa…';
      const f = document.createElement('iframe');
      f.src = box.dataset.map; f.title = 'Mapa: Rua Monodora, 378, Gardênia Azul'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.addEventListener('load', () => { box.classList.add('is-loaded'); btn.removeAttribute('aria-busy'); });
      box.appendChild(f);
      setTimeout(() => { if (!box.classList.contains('is-loaded')) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = 'Tentar de novo'; f.remove(); } }, 15000);
    });
  });

  /* ---------- ministérios: um aberto por vez (para navegadores sem details[name]) ---------- */
  const mitems = $$('.mitem');
  mitems.forEach(d => d.addEventListener('toggle', () => { if (d.open) mitems.forEach(o => { if (o !== d && o.open) o.open = false; }); }));

  /* ---------- botões magnéticos (só ponteiro preciso) ---------- */
  if (fine) $$('[data-magnetic]').forEach(b => {
    let r = null;
    b.addEventListener('pointerenter', () => { r = b.getBoundingClientRect(); });
    b.addEventListener('pointermove', e => {
      if (reduced() || !r) return;
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.transform = `translate(${x * 8}px, ${y * 6}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; r = null; });
  });

  /* ---------- endereços limpos: /ministerios, /visite… rolam até a seção sem recarregar ---------- */
  const secaoDe = path => { const id = path.replace(/^\/+|\/+$/g, ''); return SECOES.includes(id) && document.getElementById(id) ? id : null; };
  const irPara = (id, smooth) => {
    const el = id ? document.getElementById(id) : null;
    if (el) el.scrollIntoView({ behavior: smooth && !reduced() ? 'smooth' : 'instant', block: 'start' });
    else scrollTo({ top: 0, behavior: smooth && !reduced() ? 'smooth' : 'instant' });
  };
  if ($('#topo')) { // só na página inicial (e nas páginas de seção, que usam o mesmo conteúdo)
    const inicial = document.body.dataset.secao;
    if (inicial && document.getElementById(inicial)) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      const go = () => irPara(inicial, false);
      requestAnimationFrame(go); addEventListener('load', go, { once: true });
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="/"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      const href = a.getAttribute('href');
      const id = secaoDe(href);
      if (!id && href !== '/') return;
      e.preventDefault();
      if (location.pathname !== href) history.pushState({ secao: id }, '', href);
      irPara(id, true);
    });
    addEventListener('popstate', () => irPara(secaoDe(location.pathname), true));
  }
})();
