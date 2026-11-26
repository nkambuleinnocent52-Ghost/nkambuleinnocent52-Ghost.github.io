document.documentElement.classList.add('has-js');

const nav = document.querySelector('#site-nav');
const menu = document.querySelector('.menu-button');
const mobile = window.matchMedia('(max-width: 53rem)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}

function updateMenuLayout() {
  if (mobile.matches && nav.contains(document.activeElement)) {
    menu.hidden = false;
    menu.focus();
  }
  if (!mobile.matches && document.activeElement === menu) {
    (nav.querySelector('[aria-current="page"]') || nav.querySelector('a')).focus();
  }
  menu.hidden = !mobile.matches;
  setMenu(false);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
mobile.addEventListener('change', updateMenuLayout);
updateMenuLayout();

const copyEmail = document.querySelector('[data-copy-email]');
if (copyEmail && navigator.clipboard) {
  const address = document.querySelector('#email-address');
  const status = document.querySelector('.copy-status');
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Copy unavailable. Select the email address to copy it manually.';
    }
  });
}

const photoDialog = document.querySelector('#photo-dialog');
if (photoDialog && typeof photoDialog.showModal === 'function') {
  const preview = photoDialog.querySelector('img');
  const caption = photoDialog.querySelector('figcaption');
  let activePhoto;
  document.querySelectorAll('[data-gallery-photo]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activePhoto = link;
      const description = link.querySelector('img').alt;
      preview.src = link.href;
      preview.alt = description;
      caption.textContent = description;
      photoDialog.showModal();
    });
  });
  photoDialog.querySelector('button').addEventListener('click', () => photoDialog.close());
  photoDialog.addEventListener('click', event => {
    if (event.target !== photoDialog) return;
    const bounds = photoDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) photoDialog.close();
  });
  photoDialog.addEventListener('close', () => {
    preview.removeAttribute('src');
    activePhoto.focus();
  });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.motion-toggle');
const motionPaused = () => reducedMotion.matches || document.documentElement.classList.contains('motion-paused');

try {
  document.documentElement.classList.toggle('motion-paused', localStorage.getItem('portfolio-pause-motion') === 'true');
} catch {
  // Effects can still be paused for the current page.
}

function updateMotionControl() {
  const paused = document.documentElement.classList.contains('motion-paused');
  motionToggle.hidden = reducedMotion.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.textContent = paused ? 'Resume effects' : 'Pause effects';
}

motionToggle.addEventListener('click', () => {
  const paused = document.documentElement.classList.toggle('motion-paused');
  try {
    localStorage.setItem('portfolio-pause-motion', String(paused));
  } catch {
    // Keep the current page setting if storage is unavailable.
  }
  updateMotionControl();
  document.dispatchEvent(new Event('portfolio-motion-change'));
});
reducedMotion.addEventListener('change', updateMotionControl);
updateMotionControl();
const feature = document.querySelector('.feature-photo');
if (feature) {
  let queued = false;
  const updateFeature = () => {
    queued = false;
    if (motionPaused()) {
      feature.style.removeProperty('--feature-scale');
      return;
    }
    const top = feature.getBoundingClientRect().top / window.innerHeight;
    const progress = Math.min(1, Math.max(0, (.94 - top) / .58));
    feature.style.setProperty('--feature-scale', .82 + progress * .18);
  };
  const scheduleFeature = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateFeature);
    }
  };
  window.addEventListener('scroll', scheduleFeature, { passive: true });
  window.addEventListener('resize', scheduleFeature);
  window.addEventListener('load', scheduleFeature);
  reducedMotion.addEventListener('change', scheduleFeature);
  document.addEventListener('portfolio-motion-change', scheduleFeature);
  document.fonts?.ready.then(scheduleFeature);
  updateFeature();
}

const orb = document.querySelector('.crystal-orb');
if (orb) {
  const canvas = orb.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (context) animateOrb(orb, canvas, context);
}

function animateOrb(orb, canvas, context) {
  const particles = Array.from({ length: 96 }, (_, index) => ({
    angle: index * 2.39996,
    latitude: Math.acos(1 - 2 * (index + .5) / 96),
    distance: .72 + .24 * Math.sin(index * 6.72) ** 2
  }));
  let visible = true;
  let animation;
  let lastDraw = 0;

  function draw(time) {
    const size = canvas.width;
    const center = size / 2;
    const radius = size * .45;
    context.clearRect(0, 0, size, size);

    for (let strand = 0; strand < 3; strand += 1) {
      context.beginPath();
      for (let step = 0; step <= 88; step += 1) {
        const angle = step / 88 * Math.PI * 2;
        const wave = 1 + .018 * Math.sin(angle * 12 - time * 2 + strand) +
          .01 * Math.sin(angle * 31 + time * 3 + strand * 2);
        const distance = radius * (wave - strand * .022);
        const x = center + Math.cos(angle) * distance;
        const y = center + Math.sin(angle) * distance;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = ['#a8ffe5d9', '#b39de9a0', '#69f3d282'][strand];
      context.lineWidth = size * (strand === 0 ? .005 : .0028);
      context.stroke();
    }

    particles.forEach((particle, index) => {
      const angle = particle.angle + time * .28;
      const orbit = Math.sin(particle.latitude) * particle.distance;
      const depth = Math.sin(angle) * orbit;
      const x = center + radius * Math.cos(angle) * orbit;
      const y = center + radius * (Math.cos(particle.latitude) * particle.distance * .9 + depth * .23);
      context.globalAlpha = .37 + (depth + 1) * .22;
      context.fillStyle = index % 4 === 0 ? '#d4b6ff' : '#a1ffe5';
      context.beginPath();
      context.arc(x, y, size * (.0025 + (depth + 1) * .0011), 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function tick(timestamp) {
    if (timestamp - lastDraw >= 32) {
      draw(timestamp / 1000);
      lastDraw = timestamp;
    }
    animation = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    cancelAnimationFrame(animation);
    if (visible && !document.hidden && !motionPaused()) animation = requestAnimationFrame(tick);
    else if (motionPaused()) draw(0);
  }

  function resize() {
    const size = Math.round(orb.clientWidth * Math.min(window.devicePixelRatio || 1, 1.5));
    if (size && size !== canvas.width) {
      canvas.width = size;
      canvas.height = size;
      draw(0);
    }
  }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(orb);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    }).observe(orb);
  }
  document.addEventListener('visibilitychange', syncAnimation);
  reducedMotion.addEventListener('change', syncAnimation);
  document.addEventListener('portfolio-motion-change', syncAnimation);
  resize();
  syncAnimation();
}

const enquiry = document.querySelector('#project-enquiry');
if (enquiry) {
  const contact = document.querySelector('#email-address');
  const status = document.querySelector('#enquiry-status');
  const draftPreview = document.querySelector('#draft-preview');
  const draftText = document.querySelector('#draft-text');
  const message = enquiry.elements.namedItem('message');

  function getDraft() {
    message.setCustomValidity(message.value.trim() ? '' : 'Enter a short description of your project.');
    if (!enquiry.reportValidity()) return null;

    const fields = new FormData(enquiry);
    const subject = 'Portfolio enquiry: ' + fields.get('topic');
    const phone = fields.get('phone').trim();
    const body = [
      'Name: ' + fields.get('name').trim(),
      'Email: ' + fields.get('email').trim(),
      ...(phone ? ['Phone: ' + phone] : []),
      '',
      fields.get('message').trim()
    ].join('\r\n');
    return { subject, body };
  }

  function showDraft(text) {
    draftText.value = text;
    draftPreview.hidden = false;
  }

  message.addEventListener('input', () => message.setCustomValidity(''));
  enquiry.addEventListener('input', () => {
    status.textContent = '';
    draftPreview.hidden = true;
  });

  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    const draft = getDraft();
    if (!draft) return;

    const recipient = contact.getAttribute('href');
    const link = recipient + '?subject=' + encodeURIComponent(draft.subject) +
      '&body=' + encodeURIComponent(draft.body);
    showDraft('To: ' + contact.textContent + '\nSubject: ' + draft.subject + '\n\n' + draft.body);
    if (link.length > 1900) {
      status.textContent = 'This draft is too long to open reliably in an email app. Copy it and paste it into a new email.';
      return;
    }

    status.textContent = 'Send the draft from your email app. If it does not open, copy the draft below.';
    window.location.href = link;
  });

  enquiry.querySelector('[data-copy-draft]').addEventListener('click', async () => {
    const draft = getDraft();
    if (!draft) return;

    showDraft('To: ' + contact.textContent + '\nSubject: ' + draft.subject + '\n\n' + draft.body);
    try {
      await navigator.clipboard.writeText(draftText.value);
      status.textContent = 'Draft copied. Paste it into your email app to send it.';
    } catch {
      draftText.focus();
      draftText.select();
      status.textContent = 'The draft is selected. Copy it manually and paste it into your email app.';
    }
  });

  enquiry.hidden = false;
}
const heading = document.querySelector('.reactive-heading');
const precisePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

if (heading) {
  const words = [...heading.querySelectorAll('.tech-word')].map(word => ({
    word,
    letters: [...word.querySelectorAll('.tech-letter')]
  }));
  const accent = heading.querySelector('.gradient-text');

  heading.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !precisePointer.matches || motionPaused()) return;

    for (const { word, letters } of words) {
      const bounds = word.getBoundingClientRect();
      const nearWord = event.clientY >= bounds.top - 12 && event.clientY <= bounds.bottom + 12;
      for (const letter of letters) {
        const distance = event.clientX - bounds.left - (letter.offsetLeft - letters[0].offsetLeft) - letter.offsetWidth / 2;
        const strength = nearWord ? Math.max(0, 1 - Math.abs(distance) / 66) : 0;
        letter.style.setProperty('--letter-lift', (-strength * 8) + 'px');
        letter.style.setProperty('--letter-tilt', (Math.sign(distance) * strength * 4) + 'deg');
      }
    }

    const bounds = accent.getBoundingClientRect();
    const overAccent = event.clientX >= bounds.left && event.clientX <= bounds.right &&
      event.clientY >= bounds.top - 6 && event.clientY <= bounds.bottom + 6;
    accent.style.setProperty('--accent-lift', overAccent ? '-4px' : '0px');
  }, { passive: true });

  heading.addEventListener('pointerleave', () => {
    for (const { letters } of words) {
      for (const letter of letters) {
        letter.style.removeProperty('--letter-lift');
        letter.style.removeProperty('--letter-tilt');
      }
    }
    accent.style.removeProperty('--accent-lift');
  });
}

document.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || !precisePointer.matches || motionPaused()) return;
  const control = event.target.closest('.button, .cards > .panel');
  if (!control) return;

  const bounds = control.getBoundingClientRect();
  control.style.setProperty('--pointer-x', (event.clientX - bounds.left) + 'px');
  control.style.setProperty('--pointer-y', (event.clientY - bounds.top) + 'px');
}, { passive: true });

const ambientCanvas = document.querySelector('.ambient-fibers');
const ambientContext = ambientCanvas?.getContext('2d');
if (ambientContext) runAmbientEffects(ambientCanvas, ambientContext);

function runAmbientEffects(canvas, context) {
  const ribbons = [
    { height: .18, phase: .2, tilt: -.34, color: '114, 234, 209' },
    { height: .61, phase: 2.4, tilt: .28, color: '171, 150, 235' },
    { height: .83, phase: 4.1, tilt: -.21, color: '104, 213, 192' }
  ];
  const smoke = document.createElement('canvas');
  smoke.width = smoke.height = 72;
  const ink = smoke.getContext('2d');
  const glow = ink.createRadialGradient(30, 39, 0, 36, 36, 36);
  glow.addColorStop(0, '#d1c2fbd9');
  glow.addColorStop(.3, '#a28cdd72');
  glow.addColorStop(.7, '#6bd9c129');
  glow.addColorStop(1, '#6bd9c100');
  ink.fillStyle = glow;
  ink.fillRect(0, 0, 72, 72);

  const trail = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastDraw = 0;
  let phase = 0;

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const threads = width < 700 ? 19 : 32;
    const steps = width < 700 ? 40 : 58;
    const spread = Math.min(height * .21, 170);

    for (const ribbon of ribbons) {
      for (let thread = 0; thread < threads; thread += 1) {
        const offset = thread / (threads - 1) - .5;
        context.beginPath();
        for (let step = 0; step <= steps; step += 1) {
          const along = step / steps;
          const wave = along * 8.9 + ribbon.phase + time * .54;
          const twist = Math.cos(along * 7.8 - time * .43 + ribbon.phase);
          const x = (along * 1.16 - .08) * width;
          const y = (ribbon.height + (along - .5) * ribbon.tilt) * height +
            Math.sin(wave) * spread * .45 + offset * spread * twist;
          if (step === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }

        context.strokeStyle = 'rgba(' + ribbon.color + ', ' + (.095 + .065 * Math.cos(offset * 2.8)) + ')';
        context.lineWidth = thread % 6 === 0 ? 1.15 : .74;
        context.setLineDash(thread % 3 === 0 ? [1, 6] : []);
        context.lineDashOffset = -time * 15 - thread * 2;
        context.stroke();
      }
    }
    context.setLineDash([]);

    for (const wisp of trail) {
      const age = (performance.now() - wisp.born) / 740;
      if (age >= 1) continue;
      const size = 37 + age * 26;
      context.globalAlpha = (1 - age) ** 2 * .45;
      context.drawImage(smoke, wisp.x - size / 2 + Math.sin(age * 5) * 9, wisp.y - size / 2 - age * 19, size, size);
    }
    context.globalAlpha = 1;
    while (trail.length && performance.now() - trail[0].born > 740) trail.shift();
  }

  function tick(timestamp) {
    if (timestamp - lastDraw >= 32) {
      phase += Math.min(.064, (timestamp - lastDraw) / 1000);
      draw(phase);
      lastDraw = timestamp;
    }
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1600000 / Math.max(1, width * height)));
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw(phase);
  }

  function sync() {
    cancelAnimationFrame(frame);
    trail.length = 0;
    draw(phase);
    if (!motionPaused() && !document.hidden) {
      lastDraw = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !precisePointer.matches || motionPaused()) return;
    const latest = trail[trail.length - 1];
    if (latest && Math.hypot(latest.x - event.clientX, latest.y - event.clientY) < 8) return;
    trail.push({ x: event.clientX, y: event.clientY, born: performance.now() });
    if (trail.length > 20) trail.shift();
  }, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('portfolio-motion-change', sync);
  reducedMotion.addEventListener('change', sync);
  resize();
  sync();
}