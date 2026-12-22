const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
const isSpanish = document.documentElement.lang === 'es';
const menuLabels = isSpanish
  ? { open: 'Abrir navegación', close: 'Cerrar navegación' }
  : { open: 'Open navigation', close: 'Close navigation' };

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? menuLabels.open : menuLabels.close);
    navigation.classList.toggle('open', !expanded);
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', menuLabels.open);
      navigation.classList.remove('open');
    });
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const footerDetails = document.querySelector('.site-footer > span');
if (footerDetails) {
  fetch(new URL('version.json', document.baseURI), { cache: 'no-store' })
    .then((response) => response.ok ? response.json() : null)
    .then((release) => {
      if (!release || !/^\d+\.\d+\.\d+$/.test(release.version)) return;
      const link = document.createElement('a');
      link.className = 'version-link';
      link.href = 'CHANGELOG.md';
      link.textContent = `${isSpanish ? 'Versión' : 'Version'} ${release.version} · ${isSpanish ? 'Novedades' : 'What’s new'}`;
      link.setAttribute('aria-label', `${isSpanish ? 'Cambios de la versión' : 'Release notes for version'} ${release.version}`);
      footerDetails.append(' · ', link);
    })
    .catch(() => {});
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.back-to-top').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
});
const finePointer = window.matchMedia('(pointer: fine)').matches;
const isPhone = window.matchMedia('(max-width: 760px) and (pointer: coarse)').matches;

// Reveal headings and small terminal labels as they enter view. The original
// text stays in the DOM throughout, so it remains immediately readable to AT.
const typingTargets = document.querySelectorAll(
  'main h1, main h2, main h3, main .eyebrow, main .hero-footnote, main .subpage-meta, main .project-hero-meta, main .hero-scroll, main .sayit-meta, main .sayit-step-number, main .sayit-feature-grid article > span, main .service-number, main .capability-index, main .capability-tags',
);
if (!reduceMotion && typingTargets.length) {
  const beginTyping = (element, startDelay = 0) => {
    if (element.dataset.typingDone) return;
    element.dataset.typingDone = 'true';

    const textNodes = [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement?.closest('[aria-hidden="true"]')) continue;
      if (node.nodeValue?.trim()) textNodes.push(node);
    }

    const speed = 34;
    const characters = [];
    textNodes.forEach((node) => {
      const fullText = node.nodeValue;
      const accessibleText = document.createElement('span');
      accessibleText.className = 'typing-accessible';
      accessibleText.textContent = fullText;
      const run = document.createElement('span');
      run.className = 'typing-run';
      run.setAttribute('aria-hidden', 'true');
      node.replaceWith(accessibleText, run);
      Array.from(fullText).forEach((character) => characters.push({ run, character }));
    });

    if (!characters.length) return;
    element.classList.add('typing-active');
    const caret = document.createElement('span');
    caret.className = 'typing-caret';
    caret.setAttribute('aria-hidden', 'true');
    characters[0].run.appendChild(caret);
    let index = 0;
    const typeNextCharacter = () => {
      caret.remove();
      const next = characters[index];
      next.run.append(next.character);
      index += 1;
      if (index < characters.length) {
        characters[index].run.appendChild(caret);
        window.setTimeout(typeNextCharacter, speed);
      } else {
        element.classList.remove('typing-active');
      }
    };
    window.setTimeout(typeNextCharacter, startDelay);
  };

  if ('IntersectionObserver' in window) {
    const typingObserver = new IntersectionObserver((entries, observer) => {
      const visibleEntries = entries.filter((entry) => entry.isIntersecting).sort((a, b) => {
        const verticalOrder = a.boundingClientRect.top - b.boundingClientRect.top;
        return verticalOrder || a.boundingClientRect.left - b.boundingClientRect.left;
      });
      visibleEntries.forEach((entry, index) => {
        beginTyping(entry.target, index * 55);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    typingTargets.forEach((target) => typingObserver.observe(target));
  } else {
    typingTargets.forEach((target, index) => beginTyping(target, index * 55));
  }
}

if (!reduceMotion) {
  document.body.classList.add('page-entering');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => document.body.classList.remove('page-entering'));
  });

  let navigationPending = false;
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
    event.preventDefault();
    if (navigationPending) return;
    navigationPending = true;
    document.body.classList.add('page-leaving');
    window.setTimeout(() => window.location.assign(destination.href), 240);
  });
}

if (!reduceMotion && finePointer) {
  document.querySelectorAll('.interactive-surface').forEach((surface) => {
    surface.addEventListener('pointermove', (event) => {
      surface.classList.add('pointer-glow-active');
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty('--mouse-x', `${event.clientX - bounds.left}px`);
      surface.style.setProperty('--mouse-y', `${event.clientY - bounds.top}px`);
    });
    surface.addEventListener('pointerleave', () => {
      surface.classList.remove('pointer-glow-active');
    });
  });

  document.querySelectorAll('.about-portrait-wrap').forEach((portrait) => {
    portrait.addEventListener('pointermove', (event) => {
      const bounds = portrait.getBoundingClientRect();
      const image = portrait.querySelector('.about-portrait-base');
      const imageBounds = image ? image.getBoundingClientRect() : bounds;
      portrait.style.setProperty('--portrait-x', `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
      portrait.style.setProperty('--portrait-y', `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
      portrait.style.setProperty('--reveal-x', `${((event.clientX - imageBounds.left) / imageBounds.width) * 100}%`);
      portrait.style.setProperty('--reveal-y', `${((event.clientY - imageBounds.top) / imageBounds.height) * 100}%`);
      portrait.classList.add('is-glowing');
    });
    portrait.addEventListener('pointerleave', () => {
      portrait.classList.remove('is-glowing');
    });
  });

  document.querySelectorAll('.spotlight').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const bounds = element.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      element.style.setProperty('--spotlight-x', `${x}%`);
      element.style.setProperty('--spotlight-y', `${y}%`);
    });
  });

  const hero = document.querySelector('.interactive-hero');
  if (hero) {
    const visual = hero.querySelector('.tilt-panel');
    hero.addEventListener('pointermove', (event) => {
      hero.classList.add('pointer-glow-active');
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty('--mouse-x', `${event.clientX - bounds.left}px`);
      hero.style.setProperty('--mouse-y', `${event.clientY - bounds.top}px`);

      if (visual) {
        const panel = visual.getBoundingClientRect();
        const x = Math.max(-0.5, Math.min(0.5, (event.clientX - panel.left) / panel.width - 0.5));
        const y = Math.max(-0.5, Math.min(0.5, (event.clientY - panel.top) / panel.height - 0.5));
        visual.style.setProperty('--spotlight-x', `${(x + 0.5) * 100}%`);
        visual.style.setProperty('--spotlight-y', `${(y + 0.5) * 100}%`);
        visual.style.setProperty('--tilt-x', `${-y * 4}deg`);
        visual.style.setProperty('--tilt-y', `${x * 5}deg`);
      }
    });
    hero.addEventListener('pointerleave', () => {
      hero.classList.remove('pointer-glow-active');
      if (visual) {
        visual.style.setProperty('--tilt-x', '0deg');
        visual.style.setProperty('--tilt-y', '0deg');
      }
    });
  }

  document.querySelectorAll('.magnetic').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      button.style.translate = `${x * 0.1}px ${y * 0.16}px`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.translate = '0 0';
    });
  });
}

const revealTargets = document.querySelectorAll(
  '.service-card, .process-list article, .intro-content, .capability-list article, .values-grid article',
);
if ('IntersectionObserver' in window && !reduceMotion && !isPhone) {
  revealTargets.forEach((target) => target.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((target) => revealObserver.observe(target));
}

// Allow keyboard users to close the mobile menu and return focus to its toggle.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menuButton || !navigation || !navigation.classList.contains('open')) return;
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', menuLabels.open);
  menuButton.focus();
});
document.querySelectorAll('[data-contact-form]').forEach((form) => {
  const status = form.querySelector('[data-contact-status]');
  const submit = form.querySelector('[type="submit"]');
  const startedAt = form.elements.namedItem('startedAt');
  const isSpanishPage = document.documentElement.lang === 'es';
  if (!(form instanceof HTMLFormElement) || !status || !(submit instanceof HTMLButtonElement) || !startedAt) return;

  startedAt.value = String(Date.now());
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const buttonLabel = submit.querySelector('span');
    const idleLabel = buttonLabel?.textContent ?? '';
    submit.disabled = true;
    if (buttonLabel) buttonLabel.textContent = isSpanishPage ? 'Enviando…' : 'Sending…';
    status.textContent = isSpanishPage ? 'Enviando tu mensaje…' : 'Sending your message…';
    status.classList.remove('is-error', 'is-success');

    const values = Object.fromEntries(new FormData(form).entries());
    values.startedAt = Number(values.startedAt);
    values.turnstileToken = values['cf-turnstile-response'];
    delete values['cf-turnstile-response'];

    try {
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.code || 'send-failed');
      form.reset();
      window.turnstile?.reset();
      startedAt.value = String(Date.now());
      status.textContent = isSpanishPage ? 'Gracias. Tu mensaje llegó y te responderé pronto.' : 'Thank you. Your message is on its way, and I’ll get back to you soon.';
      status.classList.add('is-success');
    } catch (error) {
      window.turnstile?.reset();
      if (error instanceof Error && error.message === 'turnstile-failed') {
        status.textContent = isSpanishPage
          ? 'Completa la verificación y vuelve a intentarlo.'
          : 'Complete the quick check and try again.';
      } else {
        status.textContent = isSpanishPage
          ? 'No se pudo enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.'
          : 'Your message could not be sent. Check your connection and try again.';
      }
      status.classList.add('is-error');
    } finally {
      submit.disabled = false;
      if (buttonLabel) buttonLabel.textContent = idleLabel;
    }
  });
});

document.addEventListener('pointerdown', (event) => {
  if (!menuButton || !navigation || !navigation.classList.contains('open')) return;
  if (event.target.closest('.site-header')) return;
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', menuLabels.open);
});

const bitcoinCopyButton = document.querySelector('[data-copy-bitcoin]');
if (bitcoinCopyButton) {
  const bitcoinCopyStatus = document.querySelector('#copy-bitcoin-status');
  const isSpanishDonationPage = document.documentElement.lang === 'es';
  bitcoinCopyButton.addEventListener('click', async () => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(bitcoinCopyButton.dataset.copyBitcoin);
        copied = true;
      } else {
        const field = document.createElement('textarea');
        field.value = bitcoinCopyButton.dataset.copyBitcoin;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        copied = document.execCommand('copy');
        field.remove();
      }
    } catch (_) {
      copied = false;
    }
    if (bitcoinCopyStatus) bitcoinCopyStatus.textContent = copied
      ? (isSpanishDonationPage ? 'Dirección copiada.' : 'Address copied.')
      : (isSpanishDonationPage ? 'No se pudo copiar. Selecciona la dirección manualmente.' : 'Could not copy. Select the address manually.');
  });
}
