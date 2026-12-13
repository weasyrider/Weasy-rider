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
    let movingKey = false;
    const keyImage = demo.querySelector('.ignition-moving-key');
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
        button.disabled = !ignition || movingKey;
        button.setAttribute('aria-pressed', String(direction === button.dataset.direction));
      }
      reset.disabled = !ignition || movingKey;
      ignitionButton.disabled = movingKey;
      ignitionButton.setAttribute('aria-busy', String(movingKey));
      ignitionButton.setAttribute('aria-pressed', String(ignition));
      ignitionButton.textContent = ignition ? messages.removeKey : messages.insertKey;
      ignitionStatus.textContent = ignition ? messages.ignitionOn : messages.ignitionOff;
      demo.classList.toggle('is-ignition-off', !ignition);
    }

    ignitionButton.addEventListener('click', async () => {
      if (movingKey) return;
      const inserting = !ignition;
      direction = null;
      lastDirection = -Infinity;
      window.clearTimeout(timeout);
      const setIgnition = () => {
        ignition = inserting;
        help.innerHTML = ignition
          ? (warning ? messages.active : initialHelp)
          : (warning ? messages.retained : messages.needsIgnition);
        render();
      };
      if (!keyImage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setIgnition();
        return;
      }
      movingKey = true;
      demo.classList.add('is-key-animating');
      render();
      // Rotate around the inserted blade before withdrawing the key. The
      // perspective and changing visible width suggest the flat head turning.
      const onPosition = 'perspective(180px) translateY(0) rotateZ(25deg) rotateY(55deg)';
      const offPosition = 'perspective(180px) translateY(0) rotateZ(-40deg) rotateY(-15deg)';
      const liftedPosition = 'perspective(180px) translateY(-110%) rotateZ(-40deg) rotateY(-15deg)';
      const frames = inserting ? [
        { transform: liftedPosition, opacity: 0, offset: 0 },
        { transform: offPosition, opacity: 1, offset: .45 },
        { transform: offPosition, opacity: 1, offset: .52 },
        { transform: onPosition, opacity: 1, offset: 1 },
      ] : [
        { transform: onPosition, opacity: 1, offset: 0 },
        { transform: offPosition, opacity: 1, offset: .48 },
        { transform: offPosition, opacity: 1, offset: .55 },
        { transform: liftedPosition, opacity: 0, offset: 1 },
      ];
      const animation = keyImage.animate(frames, { duration: 1400, easing: 'ease-in-out', fill: 'forwards' });
      // The display switches off after turning the key, before pulling it out.
      const switchTimer = !inserting ? window.setTimeout(setIgnition, 675) : 0;
      try { await animation.finished; } finally {
        window.clearTimeout(switchTimer);
        setIgnition();
        movingKey = false;
        demo.classList.remove('is-key-animating');
        animation.cancel();
        render();
      }
    });

    for (const button of controls) {
      button.addEventListener('click', () => {
        if (!ignition || movingKey) return;
        direction = button.dataset.direction;
        lastDirection = performance.now();
        window.clearTimeout(timeout);
        help.innerHTML = messages.pending;
        render();
        timeout = window.setTimeout(() => { help.innerHTML = initialHelp; }, gestureWindow);
      });
    }

    reset.addEventListener('click', () => {
      if (!ignition || movingKey) return;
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
