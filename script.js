// 1. TYPING & SWORD SLASH TRANSFORMATION EFFECT
(function () {
  var heading = document.querySelector('.hero h1.texter');
  if (!heading) return;

  var textA = "Trixy The Talent Killer";
  var textB = "Toji The Sorcerer Killer";

  function startCycle() {
    heading.setAttribute('aria-label', textA);
    heading.innerHTML = '<span id="typed-text" aria-hidden="true"></span><span class="cursor blink" id="cursor" aria-hidden="true">&nbsp;</span>';

    var target = document.getElementById('typed-text');
    var cursor = document.getElementById('cursor');
    var i = 0;

    function typeTextA() {
      i++;
      if (target) {
        target.textContent = textA.slice(0, i);
      }

      if (i < textA.length) {
        setTimeout(typeTextA, 75);
      } else {
        setTimeout(executeSlash, 1200);
      }
    }

    // Tahap 2: Animasi Tebasan Pedang - Di saat slash, teks Toji langsung muncul!
    function executeSlash() {
      heading.setAttribute('aria-label', textB);

      // Wadah potongan pedang yang LANGSUNG memuat textB ("Toji The Sorcerer Killer")
      var slashWrapper = document.createElement('span');
      slashWrapper.className = 'slash-wrapper';
      slashWrapper.innerHTML =
        '<span class="slash-beam" aria-hidden="true"></span>' +
        '<span id="typed-text" aria-hidden="true">' + textB + '</span>' +
        '<span class="cursor blink" id="cursor" aria-hidden="true">&nbsp;</span>' +
        '<span class="slice-layer slice-top" aria-hidden="true">' + textA + '</span>' +
        '<span class="slice-layer slice-bottom" aria-hidden="true">' + textA + '</span>';

      heading.innerHTML = '';
      heading.appendChild(slashWrapper);

      target = document.getElementById('typed-text');
      cursor = document.getElementById('cursor');

      // Micro-impact shake pada heading
      heading.classList.add('slashing');

      requestAnimationFrame(function () {
        slashWrapper.classList.add('slashed');

        // Bersihkan getaran dan sisa layer potongan setelah tebasan meluncur lewat
        setTimeout(function () {
          heading.classList.remove('slashing');
          var topSlice = slashWrapper.querySelector('.slice-top');
          var btmSlice = slashWrapper.querySelector('.slice-bottom');
          var beam = slashWrapper.querySelector('.slash-beam');
          if (topSlice) topSlice.remove();
          if (btmSlice) btmSlice.remove();
          if (beam) beam.remove();
        }, 550);

        // Tahap 3: Delay beberapa saat setelah teks Toji tampil
        setTimeout(function () {
          // Tahap 4: Hapus karakter mundur (backspace) seperti di awal
          var j = textB.length;
          function deleteTextB() {
            j--;
            if (target) {
              target.textContent = textB.slice(0, j);
            }

            if (j > 0) {
              setTimeout(deleteTextB, 38);
            } else {
              // Selesai menghapus, jeda sejenak lalu ulangi siklus dari awal
              setTimeout(startCycle, 500);
            }
          }
          deleteTextB();
        }, 2400); // jeda stabil membaca teks Toji
      });
    }

    setTimeout(typeTextA, 250);
  }

  startCycle();
})();

// 2. SCROLL REVEAL (IntersectionObserver with stagger)
(function () {
  var elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    elements.forEach(function (el) {
      el.classList.add('visible');
    });
  }
})();

// 3. LOGO INTERACTIVE ANIMATION
(function () {
  var logo = document.getElementById('site-logo');
  if (!logo) return;

  logo.addEventListener('click', function (e) {
    e.preventDefault();
    logo.style.transform = 'rotate(720deg) scale(1.15)';
    setTimeout(function () {
      logo.style.transform = '';
    }, 600);
  });
})();

// 4. PAGE LOADER (MONOCHROME)
(function () {
  var loader = document.getElementById('page-loader');
  var percentEl = document.getElementById('loader-percent');
  var barFill = document.getElementById('loader-bar-fill');

  if (!loader) return;

  document.body.classList.add('is-loading');

  var progress = 0;
  var isLoaded = document.readyState === 'complete';
  var minDurationPassed = false;
  var finished = false;

  setTimeout(function () {
    minDurationPassed = true;
  }, 850);

  function setProgress(val) {
    progress = Math.min(100, Math.max(0, Math.round(val)));
    if (percentEl) percentEl.textContent = progress + '%';
    if (barFill) barFill.style.width = progress + '%';
  }

  function finishLoader() {
    if (finished) return;
    finished = true;
    setProgress(100);
    setTimeout(function () {
      loader.classList.add('is-done');
      document.body.classList.remove('is-loading');
    }, 220);
  }

  var timer = setInterval(function () {
    if (isLoaded && minDurationPassed) {
      setProgress(progress + 14);
      if (progress >= 100) {
        clearInterval(timer);
        finishLoader();
      }
    } else if (progress < 88) {
      setProgress(progress + (88 - progress) * 0.14 + 1.5);
    }
  }, 50);

  window.addEventListener('load', function () {
    isLoaded = true;
  });

  // Safety fallback so loader never blocks page indefinitely
  setTimeout(function () {
    isLoaded = true;
    clearInterval(timer);
    finishLoader();
  }, 2600);
})();

// 6. INTERACTIVE LANYARD (SPRING-PENDULUM PHYSICS, DRAG, GLARE & FLIP)
(function () {
  var container = document.getElementById('hero-lanyard');
  var rig = document.getElementById('lanyard-rig');
  var strap = document.getElementById('lanyard-strap');
  var pendulum = document.getElementById('lanyard-pendulum');
  var card = document.getElementById('lanyard-card');
  var loader = document.getElementById('page-loader');

  if (!container || !rig || !strap || !pendulum || !card) return;

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);

  // Trigger entrance drop after loader finishes (or immediately)
  function triggerEntrance() {
    container.classList.add('is-entered');
  }

  if (!loader || prefersReduced) {
    triggerEntrance();
  } else {
    var entranceObserver = new MutationObserver(function () {
      if (loader.classList.contains('is-done')) {
        triggerEntrance();
        entranceObserver.disconnect();
      }
    });
    entranceObserver.observe(loader, { attributes: true, attributeFilter: ['class'] });
    setTimeout(triggerEntrance, 2900);
  }

  // Spring-pendulum state
  var state = {
    x: 0, y: 0, vx: 0, vy: 0,
    rotZ: 0, vRotZ: 0,
    tiltX: 0, tiltY: 0,
    targetTiltX: 0, targetTiltY: 0,
    isDragging: false,
    isHovering: false,
    startX: 0, startY: 0,
    dragDist: 0,
    lastPointerX: 0,
    time: 0
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function updateGlare(nx, ny, active) {
    var gx = clamp(50 + nx * 45, 10, 90);
    var gy = clamp(35 + ny * 45, 10, 90);
    card.style.setProperty('--glare-x', gx.toFixed(1) + '%');
    card.style.setProperty('--glare-y', gy.toFixed(1) + '%');
    card.style.setProperty('--glare-opacity', active ? '0.85' : '0.3');
  }

  // Hover 3D tilt & glare
  container.addEventListener('pointermove', function (e) {
    if (state.isDragging) return;
    var rect = container.getBoundingClientRect();
    var relX = (e.clientX - rect.left) / rect.width - 0.5;
    var relY = (e.clientY - rect.top) / rect.height - 0.5;
    state.isHovering = true;
    state.targetTiltY = clamp(relX * 24, -14, 14);
    state.targetTiltX = clamp(relY * -18, -11, 11);
    updateGlare(relX, relY, true);
  });

  container.addEventListener('pointerleave', function () {
    if (state.isDragging) return;
    state.isHovering = false;
    state.targetTiltX = 0;
    state.targetTiltY = 0;
    updateGlare(0, 0, false);
  });

  // Grab & Drag physics
  card.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    state.isDragging = true;
    state.startX = e.clientX;
    state.startY = e.clientY;
    state.lastPointerX = e.clientX;
    state.dragDist = 0;
    container.classList.add('is-dragging');
    if (card.setPointerCapture) {
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  window.addEventListener('pointermove', function (e) {
    if (!state.isDragging) return;
    var dx = e.clientX - state.startX;
    var dy = e.clientY - state.startY;
    state.dragDist = Math.hypot(dx, dy);

    // Elastic pull resistance
    var targetX = clamp(dx * 0.65, -90, 90);
    var targetY = clamp(dy * 0.6, -28, 95);
    var deltaMoveX = e.clientX - state.lastPointerX;
    state.lastPointerX = e.clientX;

    state.x = targetX;
    state.y = targetY;
    state.vRotZ += deltaMoveX * 0.08;
    state.targetTiltY = clamp(dx * 0.18, -16, 16);
    state.targetTiltX = clamp(-dy * 0.14, -12, 12);
    updateGlare(clamp(dx / 150, -0.5, 0.5), clamp(dy / 150, -0.5, 0.5), true);
  });

  function endDrag(e) {
    if (!state.isDragging) return;
    state.isDragging = false;
    container.classList.remove('is-dragging');
    if (card.releasePointerCapture && e && e.pointerId !== undefined) {
      try { card.releasePointerCapture(e.pointerId); } catch (err) {}
    }

    // If it was a tap/click rather than a drag, flip card with a physical impulse
    if (state.dragDist < 6) {
      card.classList.toggle('is-flipped');
      state.vRotZ += card.classList.contains('is-flipped') ? 2.4 : -2.4;
      state.vy -= 2.5;
    }

    if (!state.isHovering) {
      state.targetTiltX = 0;
      state.targetTiltY = 0;
      updateGlare(0, 0, false);
    }
  }

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // Prevent native button click double-trigger since pointerup handles tap/flip
  card.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.classList.toggle('is-flipped');
      state.vRotZ += 2.0;
    }
  });

  // 60fps Damped Spring-Pendulum Loop
  function tick() {
    state.time += 0.025;

    if (!state.isDragging) {
      // Spring back translation (stiffness + damping)
      var ax = -0.14 * state.x - 0.18 * state.vx;
      var ay = -0.16 * state.y - 0.2 * state.vy;
      state.vx += ax;
      state.vy += ay;
      state.x += state.vx;
      state.y += state.vy;
    }

    // Gentle idle pendulum breeze when untouched
    var idleBreeze = (!prefersReduced && !lowPower && !state.isDragging && !state.isHovering) ? Math.sin(state.time * 0.9) * 1.4 : 0;
    var targetAngle = idleBreeze - state.x * 0.16;
    var aRot = (targetAngle - state.rotZ) * 0.11 - state.vRotZ * 0.14;
    state.vRotZ += aRot;
    state.rotZ += state.vRotZ;

    // Smoothly interpolate 3D tilt
    state.tiltX += (state.targetTiltX - state.tiltX) * 0.14;
    state.tiltY += (state.targetTiltY - state.tiltY) * 0.14;

    // Stretch & angle strap from top anchor to clasp
    var baseHeight = window.innerWidth <= 720 ? 44 : 76;
    var endY = Math.max(24, baseHeight + state.y);
    var strapDist = Math.hypot(state.x, endY);
    var strapAngle = Math.atan2(-state.x, endY) * (180 / Math.PI);

    strap.style.height = strapDist.toFixed(2) + 'px';
    strap.style.transform = 'rotate(' + strapAngle.toFixed(2) + 'deg)';

    pendulum.style.transform =
      'translate3d(' + state.x.toFixed(2) + 'px, ' + state.y.toFixed(2) + 'px, 0) ' +
      'rotate(' + state.rotZ.toFixed(2) + 'deg) ' +
      'rotateX(' + state.tiltX.toFixed(2) + 'deg) ' +
      'rotateY(' + state.tiltY.toFixed(2) + 'deg)';

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();

// 7. MOBILE NAV TOGGLE
(function () {
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!nav.classList.contains('is-open'));
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 720) setOpen(false);
  });
})();

// 8. CASE STUDY DIALOGS
(function () {
  var buttons = document.querySelectorAll('[data-case-study]');
  if (!buttons.length) return;

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dialog = document.getElementById(btn.getAttribute('data-case-study'));
      if (!dialog) return;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    });
  });

  document.querySelectorAll('.case-dialog').forEach(function (dialog) {
    dialog.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { dialog.close(); });
    });
    dialog.querySelectorAll('.case-cta').forEach(function (el) {
      el.addEventListener('click', function () { dialog.close(); });
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  });
})();

// 9. CONTACT FORM (AJAX to contact.php)
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var submitBtn = document.getElementById('cf-submit');

  function setStatus(msg, kind) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    submitBtn.disabled = true;
    setStatus('Sending...', '');
    fetch(form.getAttribute('action'), {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, data: data };
      });
    }).then(function (result) {
      if (result.ok && result.data && result.data.ok) {
        setStatus(result.data.message || 'Message sent. I will reply soon.', 'success');
        form.reset();
      } else {
        setStatus((result.data && result.data.message) || 'Something went wrong. Please email me directly.', 'error');
      }
    }).catch(function () {
      setStatus('Network error. Please email me directly at tiarismuhammadbach@gmail.com', 'error');
    }).finally(function () {
      submitBtn.disabled = false;
    });
  });
})();

// 10. PROJECT FILTER BY CATEGORY
(function () {
  var pills = document.querySelectorAll('.filter-pill');
  var cards = document.querySelectorAll('.work-card[data-category]');
  var empty = document.getElementById('work-empty');
  if (!pills.length || !cards.length) return;

  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      var filter = pill.getAttribute('data-filter');
      pills.forEach(function (p) {
        p.setAttribute('aria-pressed', p === pill ? 'true' : 'false');
      });
      var visible = 0;
      cards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible > 0;
    });
  });
})();
