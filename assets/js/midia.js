// Igreja Batista Recomeço · página Mídia (ao vivo, playlists, galeria). Sem dependências.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- horários com transmissão (horário de Brasília) ----------
     O YouTube não informa "ao vivo" sem chave de API, então o site usa a agenda:
     de 15 min antes até 2h30 depois do início, a transmissão é tratada como no ar. */
  const DEFAULT_STREAMS = [{ d: 3, h: 19, m: 30 }, { d: 0, h: 10, m: 0 }, { d: 0, h: 19, m: 0 }];
  // Agenda vem do editor do site (horários marcados como "transmite"), via data-agenda no player.
  let STREAMS = DEFAULT_STREAMS;
  try { const a = JSON.parse(document.querySelector('[data-agenda]')?.dataset.agenda || 'null'); if (Array.isArray(a) && a.length) STREAMS = a; } catch (e) {}
  const BEFORE = 15, AFTER = 150;
  const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const nowBR = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) * 1440 + (+p.hour % 24) * 60 + +p.minute;
  };
  const hourTxt = s => s.m ? `${s.h}h${String(s.m).padStart(2, '0')}` : `${s.h}h`;
  const WEEK = 7 * 1440;
  const liveState = () => {
    const now = nowBR();
    let on = null, next = null;
    STREAMS.forEach(s => {
      const start = s.d * 1440 + s.h * 60 + s.m;
      const diff = ((now - start) % WEEK + WEEK) % WEEK; // minutos desde o último início
      if (diff <= AFTER || WEEK - diff <= BEFORE) on = s;
      let wait = ((start - now) % WEEK + WEEK) % WEEK;
      if (!next || wait < next.wait) next = { s, wait };
    });
    const daysAhead = Math.floor(((now % 1440) + next.wait) / 1440);
    const when = daysAhead === 0 ? 'hoje' : daysAhead === 1 ? 'amanhã' : (next.s.d === 0 ? 'no domingo' : 'na ' + DAYS[next.s.d]);
    return { on, next: next.s, when };
  };

  /* ---------- players: o vídeo só carrega no clique ---------- */
  const embed = (player, kind) => {
    if (player.querySelector('iframe')) return;
    let src, title;
    if (kind === 'live') {
      src = `https://www.youtube.com/embed/live_stream?channel=${player.dataset.live}&autoplay=1&rel=0`;
      title = 'Transmissão ao vivo da Igreja Batista Recomeço';
    } else {
      const list = kind === 'last' ? player.dataset.last : player.dataset.list;
      src = `https://www.youtube-nocookie.com/embed/videoseries?list=${list}&autoplay=1&rel=0`;
      title = kind === 'last' ? 'Último culto transmitido' : 'Playlist de vídeos da Igreja Batista Recomeço';
    }
    const f = document.createElement('iframe');
    f.src = src; f.title = title;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    player.classList.add('is-loading');
    f.addEventListener('load', () => { player.classList.remove('is-loading'); player.classList.add('is-playing'); }, { once: true });
    player.appendChild(f);
    f.focus({ preventScroll: true });
  };
  $$('[data-player]').forEach(p => p.addEventListener('click', e => {
    const b = e.target.closest('[data-play]');
    if (b) embed(p, b.dataset.play);
  }));

  /* ---------- estado do "ao vivo" ---------- */
  const live = $('[data-player][data-live]'), status = $('[data-live-status]');
  if (live && status) {
    const badge = $('[data-player-badge]', live), msg = $('[data-player-msg]', live);
    const bLive = $('[data-play="live"]', live), bLast = $('[data-play="last"]', live);
    const actions = bLive.parentElement;
    const update = () => {
      const { on, next, when } = liveState();
      const isOn = !!on;
      live.classList.toggle('is-live', isOn); status.classList.toggle('is-live', isOn);
      if (isOn) {
        badge.textContent = 'Ao vivo agora';
        msg.textContent = `Culto de ${DAYS[on.d]}, ${hourTxt(on)}. Clique para assistir à transmissão.`;
        $('.live-status-txt', status).textContent = `Horário de culto agora (${DAYS[on.d]}, ${hourTxt(on)}): a transmissão abre aqui embaixo.`;
        $('.play-label', bLive).textContent = 'Assistir ao vivo';
        actions.prepend(bLive); bLive.classList.remove('play-2'); bLast.classList.add('play-2');
      } else {
        badge.textContent = 'Fora do ar';
        msg.textContent = `Não estamos ao vivo agora. A próxima transmissão é ${when}, às ${hourTxt(next)}.`;
        $('.live-status-txt', status).textContent = `Próxima transmissão: ${when}, às ${hourTxt(next)}.`;
        $('.play-label', bLive).textContent = 'Abrir transmissão ao vivo';
        actions.prepend(bLast); bLast.classList.remove('play-2'); bLive.classList.add('play-2');
      }
    };
    update(); setInterval(update, 60000);
  }

  /* ---------- abas das playlists ---------- */
  const tabs = $$('[role="tab"]');
  const select = (t, focus) => {
    tabs.forEach(x => {
      const on = x === t, pane = document.getElementById(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      if (pane) { pane.hidden = !on; if (on) $$('.reveal', pane).concat(pane.classList.contains('reveal') ? [pane] : []).forEach(el => el.classList.add('in')); }
    });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[e.key];
      if (k === undefined) return;
      e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- galeria: foto aparece suave ao carregar ---------- */
  $$('.g-link img').forEach(img => {
    const done = () => img.closest('.g-link').classList.add('is-loaded');
    img.complete && img.naturalWidth ? done() : img.addEventListener('load', done, { once: true });
  });

  /* ---------- lightbox ---------- */
  const lb = $('[data-lightbox]'), links = $$('[data-gallery] .g-link');
  if (!lb || typeof lb.showModal !== 'function' || !links.length) return; // sem <dialog>: o link abre a foto
  const img = $('[data-lb-img]', lb), avif = $('[data-lb-avif]', lb), alt = $('[data-lb-alt]', lb), count = $('[data-lb-count]', lb);
  let i = 0, opener = null;
  const srcs = (a, ext) => {
    const n = a.dataset.full, big = +a.dataset.w;
    return [960, big].filter((w, k, arr) => arr.indexOf(w) === k).map(w => `/assets/img/fotos/${n}-${w}.${ext} ${w}w`).join(', ');
  };
  const show = k => {
    i = (k + links.length) % links.length;
    const a = links[i], thumb = $('img', a);
    lb.classList.add('is-swapping');
    if (a.dataset.full) {
      avif.srcset = srcs(a, 'avif'); avif.sizes = '100vw';
      img.sizes = '100vw'; img.srcset = srcs(a, 'webp'); img.src = `/assets/img/fotos/${a.dataset.full}-960.webp`;
    } else { // foto enviada pelo editor: um arquivo só
      avif.removeAttribute('srcset'); img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = a.href;
    }
    const tw = +thumb.getAttribute('width'), th = +thumb.getAttribute('height');
    if (tw && th) { img.width = tw; img.height = th; } else { img.removeAttribute('width'); img.removeAttribute('height'); }
    img.alt = thumb.alt; alt.textContent = thumb.alt; count.textContent = `${i + 1} de ${links.length}`;
    const ready = () => lb.classList.remove('is-swapping');
    img.complete ? ready() : img.addEventListener('load', ready, { once: true });
    [i + 1, i - 1].forEach(j => { const n = links[(j + links.length) % links.length]; const p = new Image(); p.src = n.dataset.full ? `/assets/img/fotos/${n.dataset.full}-960.webp` : n.href; });
  };
  links.forEach((a, k) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); opener = a; show(k); lb.showModal();
    document.documentElement.classList.add('lb-open');
  }));
  lb.addEventListener('close', () => { document.documentElement.classList.remove('lb-open'); opener?.focus({ preventScroll: true }); });
  $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
  $('[data-lb-prev]', lb).addEventListener('click', () => show(i - 1));
  $('[data-lb-next]', lb).addEventListener('click', () => show(i + 1));
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
  });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-fig')) lb.close(); });
  // arrastar para os lados no celular
  let x0 = null, y0 = 0;
  lb.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  lb.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(i + (dx < 0 ? 1 : -1));
  });
  lb.addEventListener('pointercancel', () => { x0 = null; });
})();
