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
    const reset = demo.querySelector('[data-reset]');
    const ignitionButton = demo.querySelector('[data-ignition]');
    const ignitionStatus = demo.querySelector('[data-ignition-status]');
    const gestureWindow = 1000;
    let warning = false;
    let ignition = true;
    let direction = null;
    let lastDirection = -Infinity;
    let timeout = 0;
    let blinkTimer = 0;
    let lit = true;

    function paint() {
      const hazards = warning && !direction;
      lamp.classList.toggle('is-demo-lit', hazards && lit);
      for (const side of ['left', 'right']) {
        arrows[side].classList.toggle('is-lit', lit && direction === side);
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
        button.disabled = !ignition;
        button.setAttribute('aria-pressed', String(direction === button.dataset.direction));
      }
      reset.disabled = !ignition;
      ignitionButton.setAttribute('aria-pressed', String(ignition));
      ignitionButton.textContent = ignition ? messages.removeKey : messages.insertKey;
      ignitionStatus.textContent = ignition ? messages.ignitionOn : messages.ignitionOff;
      demo.classList.toggle('is-ignition-off', !ignition);
    }

    ignitionButton.addEventListener('click', () => {
      ignition = !ignition;
      direction = null;
      lastDirection = -Infinity;
      window.clearTimeout(timeout);
      help.innerHTML = ignition
        ? (warning ? messages.active : initialHelp)
        : (warning ? messages.retained : messages.needsIgnition);
      render();
    });

    for (const button of controls) {
      button.addEventListener('click', () => {
        if (!ignition) return;
        direction = button.dataset.direction;
        lastDirection = performance.now();
        window.clearTimeout(timeout);
        help.innerHTML = messages.pending;
        render();
        timeout = window.setTimeout(() => { help.innerHTML = initialHelp; }, gestureWindow);
      });
    }

    reset.addEventListener('click', () => {
      if (!ignition) return;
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
