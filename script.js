/* EvolveMax v4: vanilla JS, no dependencies. Everything degrades to static, readable HTML. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = !reduce;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var vh = window.innerHeight;
  if (motion) { root.classList.add('js-story'); }
  if (motion && window.matchMedia('(min-width: 900px) and (min-height: 640px)').matches) root.classList.add('js-evolve');

  /* ---------- reveal on scroll ---------- */
  var revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
  $$('.reveal').forEach(function (el) { if (revealIO && motion) revealIO.observe(el); else el.classList.add('in'); });

  /* ---------- word fill (How it works) ---------- */
  var fills = $$('.fill');
  fills.forEach(function (p) {
    var words = p.textContent.split(/(\s+)/);
    p.textContent = '';
    words.forEach(function (w) {
      if (/^\s+$/.test(w)) { p.appendChild(document.createTextNode(w)); return; }
      var s = document.createElement('span'); s.className = 'w'; s.textContent = w; p.appendChild(s);
    });
    p._w = $$('.w', p);
  });

  /* ---------- hero conversation (timeline driven, seekable) ---------- */
  var hero = (function () {
    var chat = $('#hero-chat'), field = $('#hero-field'), send = $('.hero .send');
    if (!chat) return null;
    var L = 14.5, items = [];
    $$('[data-at]', chat).forEach(function (el) {
      var it = { el: el, at: parseFloat(el.getAttribute('data-at')), me: el.classList.contains('me'), text: el.textContent };
      var c = el.getAttribute('data-compose'); if (c) { c = c.split(','); it.cs = +c[0]; it.ce = +c[1]; }
      var d = el.getAttribute('data-dots');
      if (d) {
        it.ds = +d;
        var dots = document.createElement('p'); dots.className = 'b max dots'; dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = '<i></i><i></i><i></i>'; dots.style.display = 'none';
        chat.insertBefore(dots, el); it.dots = dots; it.di = $$('i', dots);
      }
      items.push(it);
    });
    chat.setAttribute('aria-hidden', 'true');
    var ease = function (k) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
    var lastField = null;
    function render(t) {
      var compose = '';
      items.forEach(function (it) {
        var d = t - it.at;
        if (d < 0) { it.el.style.display = 'none'; }
        else {
          it.el.style.display = '';
          var k = clamp(d / 0.42, 0, 1), e = ease(k);
          it.el.style.opacity = clamp(d / 0.18, 0, 1);
          it.el.style.transform = 'translateY(' + ((1 - e) * 10).toFixed(2) + 'px) scale(' + (0.82 + 0.18 * e).toFixed(4) + ')';
          it.el.style.transformOrigin = it.me ? '100% 100%' : '0 100%';
        }
        if (it.dots) {
          var on = t >= it.ds && t < it.at;
          it.dots.style.display = on ? '' : 'none';
          if (on) {
            var dd = t - it.ds;
            it.dots.style.opacity = clamp(dd / 0.2, 0, 1);
            it.di.forEach(function (i, j) {
              var s = Math.max(0, Math.sin((t * 1.6 - j * 0.2) * Math.PI * 2));
              i.style.opacity = (0.35 + 0.65 * s).toFixed(3);
              i.style.transform = 'translateY(' + (-s * 2.5).toFixed(2) + 'px)';
            });
          }
        }
        if (it.cs !== undefined && t >= it.cs && t < it.at) {
          var n = Math.round(it.text.length * clamp((t - it.cs) / (it.ce - it.cs), 0, 1));
          compose = it.text.slice(0, n);
        }
      });
      var caretOn = compose && (Math.floor(t * 2.4) % 2 === 0 || compose.length < 60);
      var html = compose ? escapeHtml(compose) + (caretOn ? '<span class="caret"></span>' : '') : '<span class="ph">iMessage</span>';
      if (html !== lastField) { field.innerHTML = html; lastField = html; send.classList.toggle('on', !!compose); }
      var fade = t > L - 1.1 ? 1 - clamp((t - (L - 1.1)) / 0.8, 0, 1) : 1;
      chat.style.opacity = fade;
    }
    function escapeHtml(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
    var running = false, t0 = 0, offset = 0, raf = 0, manual = false;
    function frame(now) { if (!running) return; render(((now - t0) / 1000 + offset) % L); raf = requestAnimationFrame(frame); }
    function play() { if (running || manual || !motion) return; running = true; t0 = performance.now(); raf = requestAnimationFrame(frame); }
    function pause() { if (!running) return; running = false; cancelAnimationFrame(raf); offset = ((performance.now() - t0) / 1000 + offset) % L; }
    if (!motion) render(11); else render(0);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : pause(); }).observe(chat);
    else play();
    document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
    window.__maxHero = { length: L, seek: function (t) { manual = true; pause(); render(t); } };
    return { render: render };
  })();

  /* ---------- pinned story ---------- */
  var story = $('#story'), stItems = $$('.st-item'), scenes = $$('.scene'), bars = $$('.st-progress i'), curStep = -1;
  function setStep(i) {
    if (i === curStep) return; curStep = i;
    stItems.forEach(function (el, j) { el.classList.toggle('on', j === i); el.classList.toggle('past', j < i); });
    scenes.forEach(function (el, j) { el.classList.toggle('on', j === i); });
  }
  if (!motion && 'IntersectionObserver' in window) {
    var stIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.getAttribute('data-i')); }); }, { rootMargin: '-40% 0px -40% 0px' });
    stItems.forEach(function (el) { stIO.observe(el); });
  }
  setStep(0);

  /* ---------- evolve graph ---------- */
  var learnNodes = $$('.nd.learn'), learnLines = $$('.ln[data-learn]'), ask = $('#ev-ask'), toast = $('#ev-toast'), skillName = $('#ev-skill'), curLearn = -1;
  function setLearned(n) {
    if (n === curLearn) return; curLearn = n;
    learnNodes.forEach(function (el) { var k = +el.getAttribute('data-learn'); el.classList.toggle('on', k <= n); el.classList.toggle('new', k === n); });
    learnLines.forEach(function (el) { el.classList.toggle('on', +el.getAttribute('data-learn') <= n); });
    var node = learnNodes[clamp(n, 1, learnNodes.length) - 1];
    if (!node || !ask) return;
    var show = function () { ask.querySelector('span').textContent = node.getAttribute('data-ask'); skillName.textContent = node.textContent; ask.classList.remove('swap'); toast.classList.toggle('swap', n < 1); };
    if (motion) { ask.classList.add('swap'); toast.classList.add('swap'); setTimeout(show, 220); } else show();
  }
  var evolve = $('#evolves'), evolvePinned = root.classList.contains('js-evolve');
  if (!motion) setLearned(learnNodes.length);
  else if (!evolvePinned) {
    // time driven on small screens: learn one skill every 1.7s while visible, then hold
    setLearned(0);
    var evTimer = 0, evN = 0;
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !evTimer && evN < learnNodes.length) {
        evTimer = setInterval(function () { evN++; setLearned(evN); if (evN >= learnNodes.length) { clearInterval(evTimer); } }, 1700);
      } else if (!es[0].isIntersecting && evTimer) { clearInterval(evTimer); evTimer = 0; }
    }, { threshold: 0.3 }).observe($('#graph'));
  } else setLearned(0);

  /* ---------- sequenced demos (web chat window, team) ---------- */
  $$('[data-seq]').forEach(function (box) {
    var steps = $$('[data-at]', box), loop = +box.getAttribute('data-loop') || 10000, timers = [], playing = false, loopT = 0;
    if (!motion) { steps.forEach(function (el) { if (!el.hasAttribute('data-until')) el.classList.add('on'); if (el.hasAttribute('data-done')) el.classList.add('done'); }); return; }
    function clear() { timers.forEach(clearTimeout); timers = []; clearTimeout(loopT); }
    function run() {
      steps.forEach(function (el) { el.classList.remove('on', 'done'); });
      steps.forEach(function (el) {
        timers.push(setTimeout(function () { el.classList.add('on'); }, +el.getAttribute('data-at')));
        if (el.hasAttribute('data-until')) timers.push(setTimeout(function () { el.classList.remove('on'); }, +el.getAttribute('data-until')));
        if (el.hasAttribute('data-done')) timers.push(setTimeout(function () { el.classList.add('done'); }, +el.getAttribute('data-done')));
      });
      loopT = setTimeout(function () { if (playing) run(); }, loop);
    }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !playing) { playing = true; run(); }
      else if (!es[0].isIntersecting && playing) { playing = false; clear(); }
    }, { threshold: 0.35 }).observe(box);
  });

  /* ---------- video: play only when visible; static for reduced motion ---------- */
  var video = $('#demo-video');
  if (video) {
    if (!motion) { video.removeAttribute('autoplay'); video.pause(); video.setAttribute('controls', ''); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause();
      }, { threshold: 0.25 }).observe(video);
    }
  }

  /* ---------- scroll loop: nav, parallax, story progress, evolve progress, word fill ---------- */
  var hwSteps = $$('.hw-step');
  var nav = $('#nav'), parallax = $$('[data-parallax]'), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 8);
    if (evolve) { var er = evolve.getBoundingClientRect(); nav.classList.toggle('dark', er.top <= 56 && er.bottom > 56); }
    if (!motion) return;
    parallax.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var s = parseFloat(el.getAttribute('data-parallax')) || 0;
      el.style.transform = 'translate3d(0,' + ((r.top) * -s).toFixed(1) + 'px,0)';
    });
    if (story) {
      var sr = story.getBoundingClientRect(), span = sr.height - vh;
      var p = clamp(-sr.top / span, 0, 0.9999), n = stItems.length;
      setStep(Math.floor(p * n));
      bars.forEach(function (b, j) { b.style.setProperty('--p', clamp(p * n - j, 0, 1).toFixed(3)); });
    }
    if (evolvePinned && evolve) {
      var r2 = evolve.getBoundingClientRect(), sp = r2.height - vh;
      var q = clamp((-r2.top + vh * 0.25) / sp, 0, 1);
      setLearned(Math.min(learnNodes.length, Math.floor(q * (learnNodes.length + 0.6))));
    }
    hwSteps.forEach(function (st, j) {
      var lr = st.getBoundingClientRect(), nx = hwSteps[j + 1];
      var end = nx ? nx.getBoundingClientRect().top : lr.bottom;
      st.style.setProperty('--sp', clamp((vh * 0.62 - lr.top - 28) / Math.max(1, end - lr.top), 0, 1).toFixed(3));
      var k = clamp((vh * 0.96 - lr.top) / (vh * 0.4), 0, 1);
      st.style.setProperty('--k', k.toFixed(3));
      if (lr.top < vh * 0.74) st.classList.add('on');
    });
    fills.forEach(function (p) {
      var r = p.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var k = clamp((vh * 0.88 - r.top) / (vh * 0.45), 0, 1), lit = Math.round(k * p._w.length);
      if (lit === p._lit) return; p._lit = lit;
      p._w.forEach(function (w, j) { w.classList.toggle('lit', j < lit); });
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; req(); });
  onScroll();

  /* ---------- waitlist form ---------- */
  // ============================================================================
  // WAITLIST_ENDPOINT: the ONE thing to set to start storing signups.
  // Paste a Formspree form URL here, e.g. 'https://formspree.io/f/abcdwxyz'.
  // The form POSTs JSON { email, source, page } with Accept: application/json and
  // treats any 2xx as success. While it is empty, or if a request fails, the page
  // falls back to a pre-filled email to hello@evolvemax.com (mailto).
  // ============================================================================
  var WAITLIST_ENDPOINT = window.EVOLVEMAX_WAITLIST_ENDPOINT || '';
  var MAILTO = 'hello@evolvemax.com';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var TICK = '<span class="tick" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  function mailtoHref(email) {
    return 'mailto:' + MAILTO + '?subject=' + encodeURIComponent('Early access for Max') +
      '&body=' + encodeURIComponent('Please add me to the Max early access list: ' + email);
  }
  $$('form[data-waitlist]').forEach(function (f) {
    var wrap = f.closest('[data-waitlist-wrap]') || f.parentNode;
    var input = f.querySelector('input[type=email]'), hp = f.querySelector('.hp');
    var msg = wrap.querySelector('.join-msg'), defaultMsg = msg ? msg.innerHTML : '';
    function setMsg(html, err) { if (!msg) return; msg.innerHTML = html; msg.classList.toggle('err', !!err); }
    function clearErr() { f.classList.remove('invalid'); input.removeAttribute('aria-invalid'); setMsg(defaultMsg, false); }
    input.addEventListener('input', function () { if (f.classList.contains('invalid')) clearErr(); });
    function finish(html, cls) {
      var box = document.createElement('div');
      box.className = 'join-ok' + (cls ? ' ' + cls : '');
      box.setAttribute('role', 'status'); box.setAttribute('tabindex', '-1');
      box.innerHTML = html;
      wrap.innerHTML = ''; wrap.appendChild(box); box.focus({ preventScroll: true });
    }
    function viaMail(email) {
      location.href = mailtoHref(email);
      finish(TICK + '<span>Almost there. Your email app opened with a note to us. Press send to join.</span>', 'mail');
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.classList.contains('busy')) return;
      var email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        f.classList.add('invalid'); input.setAttribute('aria-invalid', 'true');
        setMsg(email ? 'That email does not look right. Try again.' : 'Please enter your email.', true);
        input.focus(); return;
      }
      if (hp && hp.value) { finish(TICK + '<span>Thanks! You are on the list.</span>'); return; }
      if (!WAITLIST_ENDPOINT) { viaMail(email); return; }
      f.classList.add('busy'); input.setAttribute('aria-busy', 'true');
      setMsg('Adding you to the list...', false);
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);
      fetch(WAITLIST_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: email, source: 'evolvemax-landing-v4', page: location.href }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        clearTimeout(to);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        finish(TICK + '<span>Thanks! You are on the list. We will email you when your spot opens.</span>');
      }).catch(function () {
        clearTimeout(to);
        f.classList.remove('busy'); input.removeAttribute('aria-busy');
        setMsg('Sorry, that did not go through. <a href="' + mailtoHref(email) + '">Email us instead</a> or try again.', true);
      });
    });
  });
})();
