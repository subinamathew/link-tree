(() => {
  'use strict';

  const DEFAULT_SHARE_URL = 'https://kirche-echo.de/';
  const DEFAULT_TITLE = 'Echo Kirche – Weihnachten';
  const DEFAULT_TEXT = 'Weihnachten mit Echo Kirche erleben!';

  function sanitizeShareUrl(raw) {
    if (!raw || typeof raw !== 'string') return DEFAULT_SHARE_URL;
    try {
      const parsed = new URL(raw.trim());
      if (parsed.protocol === 'https:') return parsed.toString();
    } catch {
      // Ignore invalid/relative URLs; never substitute window.location.href
    }
    return DEFAULT_SHARE_URL;
  }

  function inferMimeAndExt(imageSrc, blobType) {
    const cleanPath = String(imageSrc || '').split('?')[0].split('#')[0].toLowerCase();
    const validType = blobType && blobType.startsWith('image/') ? blobType : '';
    if (cleanPath.endsWith('.webp')) return { mime: validType || 'image/webp', ext: 'webp' };
    if (cleanPath.endsWith('.png')) return { mime: validType || 'image/png', ext: 'png' };
    if (cleanPath.endsWith('.jpg') || cleanPath.endsWith('.jpeg')) return { mime: validType || 'image/jpeg', ext: 'jpg' };
    if (cleanPath.endsWith('.svg')) return { mime: validType || 'image/svg+xml', ext: 'svg' };
    return { mime: validType || 'image/webp', ext: 'webp' };
  }

  function setStatus(card, message) {
    const status = card?.querySelector('.image-card__share-status');
    if (status) status.textContent = message;
  }

  function copyShareText(payload, card, btn) {
    const combined = [payload.title, payload.text, payload.url].filter(Boolean).join('\n');
    const done = () => {
      if (btn) btn.textContent = 'Kopiert!';
      setStatus(card, 'Text und Link kopiert.');
      setTimeout(() => {
        if (btn) btn.textContent = 'Text & Link kopieren';
      }, 2000);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(combined).then(done).catch(() => {
        fallbackCopy(combined, done, () => setStatus(card, 'Kopieren fehlgeschlagen.'));
      });
    } else {
      fallbackCopy(combined, done, () => setStatus(card, 'Kopieren fehlgeschlagen.'));
    }
  }

  function fallbackCopy(text, onSuccess, onError) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) onSuccess();
      else onError();
    } catch {
      onError();
    }
  }

  function openFallbackPanel(card, payload, filename, reason) {
    let panel = card.querySelector('.image-card__share-fallback');
    if (panel) {
      panel.hidden = false;
      if (reason) setStatus(card, reason);
      return;
    }

    panel = document.createElement('div');
    panel.className = 'image-card__share-fallback';

    const downloadLink = document.createElement('a');
    downloadLink.className = 'image-card__share-action';
    downloadLink.setAttribute('href', payload.imageSrc);
    downloadLink.setAttribute('download', filename);
    downloadLink.textContent = 'Bild speichern';
    panel.appendChild(downloadLink);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'image-card__share-action';
    copyBtn.textContent = 'Text & Link kopieren';
    copyBtn.addEventListener('click', () => copyShareText(payload, card, copyBtn));
    panel.appendChild(copyBtn);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      const textShareBtn = document.createElement('button');
      textShareBtn.type = 'button';
      textShareBtn.className = 'image-card__share-action';
      textShareBtn.textContent = 'Link teilen';
      textShareBtn.addEventListener('click', async () => {
        try {
          await navigator.share({ title: payload.title, text: payload.text, url: payload.url });
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          setStatus(card, 'Teilen nicht möglich. Bitte Text & Link kopieren.');
        }
      });
      panel.appendChild(textShareBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'image-card__share-close';
    closeBtn.setAttribute('aria-label', 'Teilen-Optionen schließen');
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', () => {
      panel.remove();
      card.querySelector('[data-image-share]')?.focus();
    });
    panel.appendChild(closeBtn);

    card.appendChild(panel);
    if (reason) setStatus(card, reason);
  }

  async function handleShareClick(btn) {
    const card = btn.closest('.image-card');
    if (!card) return;

    const imageSrc = btn.getAttribute('data-share-image') || '';
    if (!imageSrc) return;

    const payload = {
      imageSrc,
      title: (btn.getAttribute('data-share-title') || DEFAULT_TITLE).trim(),
      text: (btn.getAttribute('data-share-text') || DEFAULT_TEXT).trim(),
      url: sanitizeShareUrl(btn.getAttribute('data-share-url')),
    };

    const { ext } = inferMimeAndExt(imageSrc, '');
    const filename = `echo-kirche-bild.${ext}`;

    const canNativeShare =
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      typeof File === 'function';

    if (!canNativeShare) {
      openFallbackPanel(card, payload, filename, 'Direktes Bild-Teilen wird von diesem Browser nicht unterstützt.');
      return;
    }

    try {
      const response = await fetch(imageSrc, { mode: 'cors' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const { mime, ext: resolvedExt } = inferMimeAndExt(imageSrc, blob.type);
      const resolvedFilename = `echo-kirche-bild.${resolvedExt}`;
      const file = new File([blob], resolvedFilename, { type: mime });

      const fullPayload = {
        files: [file],
        title: payload.title,
        text: payload.text,
        url: payload.url,
      };

      if (navigator.canShare(fullPayload)) {
        await navigator.share(fullPayload);
        return;
      }

      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }

      openFallbackPanel(card, payload, resolvedFilename, 'Bild-Teilen wird hier nicht unterstützt.');
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return;
      }
      openFallbackPanel(card, payload, filename, 'Bild konnte nicht direkt geteilt werden. Alternativen verfügbar.');
    }
  }

  function spawnSnowBurst(btn) {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const card = btn.closest('.image-card');
    if (!card || typeof document.createElement !== 'function') return;

    const burst = document.createElement('span');
    burst.className = 'image-card__share-burst';
    burst.setAttribute('aria-hidden', 'true');

    const offsets = [
      [-28, -32], [-12, -40], [10, -38], [28, -28],
      [-36, -8], [36, -6], [-26, 22], [0, 30], [26, 24],
      [-14, -22], [16, -20], [0, -28]
    ];

    offsets.forEach(([tx, ty], i) => {
      const flake = document.createElement('span');
      flake.className = 'image-card__share-flake';
      flake.style.setProperty('--tx', `${tx}px`);
      flake.style.setProperty('--ty', `${ty}px`);
      flake.style.setProperty('--delay', `${(i % 4) * 40}ms`);
      burst.appendChild(flake);
    });

    btn.appendChild(burst);
    setTimeout(() => burst.remove(), 800);
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-image-share]');
    if (!btn) return;
    event.preventDefault();
    spawnSnowBurst(btn);
    handleShareClick(btn);
  });
})();
