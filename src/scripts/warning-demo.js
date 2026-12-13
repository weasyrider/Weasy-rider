export function initializeWarningDemo(messages) {
  for (const demo of document.querySelectorAll('.product-promo-photo')) {
    const lamp = demo.querySelector('.warning-demo');
    const help = demo.querySelector('.warning-help');
    const arrows = {
      left: demo.querySelector('.dashboard-indicator-left'),
      right: demo.querySelector('.dashboard-indicator-right'),
    };
    const initialHelp = help.innerHTML;
    const controls = [...demo.querySelectorAll('[data-direction]')];
    const gestureWindow = 1000;
    let warning = false;
    let direction = null;
    let lastDirection = -Infinity;
    let timeout = 0;
    let blinkTimer = 0;
    let lit = true;

    function paint() {
      const hazards = warning && !direction;
      lamp.classList.toggle('is-demo-lit', hazards && lit);
      for (const side of ['left', 'right']) {
        arrows[side].classList.toggle('is-lit', lit && (hazards || direction === side));
      }
    }

    function render() {
      window.clearInterval(blinkTimer);
      lit = true;
      paint();
      if ((warning || direction) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        blinkTimer = window.setInterval(() => { lit = !lit; paint(); }, 500);
      }
      for (const button of controls) {
        button.setAttribute('aria-pressed', String(direction === button.dataset.direction));
      }
    }

    for (const button of controls) {
      button.addEventListener('click', () => {
        direction = button.dataset.direction;
        lastDirection = performance.now();
        window.clearTimeout(timeout);
        help.innerHTML = messages.pending;
        render();
        timeout = window.setTimeout(() => { help.innerHTML = initialHelp; }, gestureWindow);
      });
    }

    demo.querySelector('[data-reset]').addEventListener('click', () => {
      // A quick direction/cancel sequence toggles the kit. A later cancel only
      // stops the turn signal, resuming any previously activated warnings.
      if (direction && performance.now() - lastDirection <= gestureWindow) warning = !warning;
      direction = null;
      lastDirection = -Infinity;
      window.clearTimeout(timeout);
      help.innerHTML = warning ? messages.active : messages.off;
      render();
    });
    render();
  }
}
