/**
 * Interactive Kintsugi Ceramic Plate Controller
 * Coordinates 6 real sliced ceramic shard PNG layers, SVG polygon hit regions,
 * centroid floating labels, category pills, and Separate All / Assemble toggle.
 */
(() => {
  const stage = document.getElementById('kintsugi-plate-stage');
  const explodeBtn = document.getElementById('btn-plate-explode');
  if (!stage) return;

  const hitPaths = Array.from(stage.querySelectorAll('.kintsugi-hit-path'));
  const shardLayers = Array.from(stage.querySelectorAll('.kintsugi-shard-layer'));
  const shardLabels = Array.from(stage.querySelectorAll('.kintsugi-shard-label'));
  const totalShards = shardLayers.length || 6;

  function getLang() {
    return typeof window.getPortfolioLang === 'function' ? window.getPortfolioLang() : 'en';
  }

  function syncExplodeButtonLabel() {
    if (!explodeBtn) return;
    const exploded = stage.classList.contains('is-exploded');
    explodeBtn.setAttribute('aria-pressed', String(exploded));
    const icon = explodeBtn.querySelector('.material-symbols-outlined');
    const label = explodeBtn.querySelector('[data-explode-label]');
    if (icon) icon.textContent = exploded ? 'close_fullscreen' : 'open_with';
    if (label) {
      const lang = getLang();
      if (lang === 'fr') label.textContent = exploded ? 'Réassembler' : 'Séparer tout';
      else if (lang === 'ar') label.textContent = exploded ? 'تجميع الطبق' : 'فصل القطع';
      else label.textContent = exploded ? 'Assemble' : 'Separate All';
    }
  }

  function activateShard(id) {
    if (typeof window.selectPlatePiece === 'function') {
      window.selectPlatePiece(id);
    }
  }

  // Hovering a shard polygon separates it smoothly and displays its skill card
  hitPaths.forEach((pathEl) => {
    const id = Number(pathEl.getAttribute('data-shard'));
    if (!id) return;

    pathEl.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' || !e.pointerType) {
        activateShard(id);
      }
    });

    pathEl.addEventListener('click', () => {
      activateShard(id);
    });

    pathEl.addEventListener('focus', () => {
      activateShard(id);
    });

    pathEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateShard(id);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextId = (id % totalShards) + 1;
        const nextEl = hitPaths.find((el) => Number(el.getAttribute('data-shard')) === nextId);
        if (nextEl) nextEl.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevId = ((id - 2 + totalShards) % totalShards) + 1;
        const prevEl = hitPaths.find((el) => Number(el.getAttribute('data-shard')) === prevId);
        if (prevEl) prevEl.focus();
      }
    });
  });

  // Also allow clicking a floating label chip if pointer reaches it
  shardLabels.forEach((lbl) => {
    const id = Number(lbl.getAttribute('data-shard'));
    if (!id) return;
    lbl.addEventListener('click', () => activateShard(id));
  });

  if (explodeBtn) {
    explodeBtn.addEventListener('click', () => {
      stage.classList.toggle('is-exploded');
      syncExplodeButtonLabel();
    });
    syncExplodeButtonLabel();
  }

  window.syncPlateExplodeLabel = syncExplodeButtonLabel;
})();
