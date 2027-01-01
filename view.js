// Apply the preference before any animation or WebGL setup, including on detail pages.
const viewing = (() => {
  const key = 'jb-motion';
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const modes = ['cinematic', 'reduced', 'static'];
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {
    /* Storage may be disabled. */
  }

  function apply() {
    const value = modes.includes(preference)
      ? preference
      : system.matches
        ? 'reduced'
        : 'cinematic';
    if (document.documentElement.dataset.motion === value) return;
    document.documentElement.dataset.motion = value;
    const select = document.getElementById('motion-mode');
    if (select) select.value = value;
    window.dispatchEvent(new Event('motionchange'));
  }
  apply();
  system.addEventListener('change', apply);
  // A back/forward cache restore may follow a preference change on another page.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    try {
      preference = localStorage.getItem(key);
    } catch {
      /* Keep the current in-memory choice. */
    }
    apply();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue;
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    let select = document.getElementById('motion-mode');
    if (!select && document.body.classList.contains('detail')) {
      const label = document.createElement('label');
      label.className = 'view-picker';
      label.append('Motion');
      select = document.createElement('select');
      select.id = 'motion-mode';
      for (const mode of modes) {
        select.add(new Option(mode[0].toUpperCase() + mode.slice(1), mode));
      }
      label.append(select);
      document.querySelector('main').append(label);
    }
    if (!select) return;
    select.value = document.documentElement.dataset.motion;
    select.addEventListener('change', () => {
      preference = select.value;
      try {
        localStorage.setItem(key, preference);
      } catch {
        /* Keep it for this page. */
      }
      apply();
    });
  });
  return {
    get reduced() {
      return document.documentElement.dataset.motion !== 'cinematic';
    },
    get static() {
      return document.documentElement.dataset.motion === 'static';
    },
  };
})();
