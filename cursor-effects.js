const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');

if (!motionPreference.matches && finePointer.matches) {
  import('https://cdn.jsdelivr.net/npm/mouse-animations/+esm')
    .then(({ Trail, Ripple }) => {
      // Soft amber trail and warm click waves, matching the portfolio palette.
      const trail = new Trail({
        color: 'rgba(231, 165, 106, 0.4)',
        size: 5,
        length: 24,
        decay: 0.045,
        blur: 10,
      });
      const ripple = new Ripple({
        color: 'rgba(242, 209, 160, 0.22)',
        duration: 760,
        maxSize: 72,
      });

      window.addEventListener('pagehide', () => {
        trail.destroy();
        ripple.destroy();
      }, { once: true });
    })
    .catch(() => {
      // The portfolio stays fully usable if the optional effect CDN is unavailable.
    });
}
