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
    let startupTimer = 0;
    const startupScreen = document.createElement('div');
    startupScreen.className = 'dashboard-startup';
    startupScreen.setAttribute('aria-hidden', 'true');
    startupScreen.innerHTML = '<svg class="dashboard-startup-eagle" viewBox="0 0 240 80" focusable="false"><path class="eagle-wing" d="M118 39C95 20 64 12 20 17c20 4 38 11 51 21-18-6-38-7-58-4 23 5 41 13 57 23-18-3-35-1-52 4 33 4 62-2 86-17l16 7 16-7c24 15 53 21 86 17-17-5-34-7-52-4 16-10 34-18 57-23-20-3-40-2-58 4 13-10 31-17 51-21-44-5-75 3-98 22-4-7-4-13-1-20l-7 11-7-11c3 7 3 13-1 20Z"/><path class="eagle-body" d="M120 31c-7 8-9 17-6 28l6 10 6-10c3-11 1-20-6-28Zm-5 7-9-5 6 11m13-6 9-5-6 11"/></svg><span class="dashboard-startup-name">MOTO GUZZI</span>';
    demo.querySelector('.warning-image')?.append(startupScreen);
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
      if (!ignition && !movingKey) {
        window.clearTimeout(startupTimer);
        demo.classList.remove('is-dashboard-starting');
      }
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
      if (inserting) {
        window.clearTimeout(startupTimer);
        demo.classList.add('is-dashboard-starting');
        startupTimer = window.setTimeout(() => demo.classList.remove('is-dashboard-starting'), 4000);
      }
      if (!keyImage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setIgnition();
        return;
      }
      movingKey = true;
      demo.classList.add('is-key-animating');
      render();
      // Rotate around the inserted blade before withdrawing the key. The
      // perspective and changing visible width suggest the flat head turning.
      const onPosition = 'perspective(180px) translateY(0) scale(.8) rotateZ(25deg) rotateY(55deg)';
      const offPosition = 'perspective(180px) translateY(0) scale(.8) rotateZ(-40deg) rotateY(-15deg)';
      // Reveal the metal blade before insertion, then progressively conceal it
      // inside the barrel. Turning starts only after the blade is seated.
      const liftedPosition = 'perspective(180px) translateY(-46%) scale(1.05) rotateZ(-40deg) rotateY(-15deg)';
      const seatedClip = 'inset(0 0 50% 0)';
      const exposedClip = 'inset(0 0 0 0)';
      const frames = inserting ? [
        { transform: liftedPosition, clipPath: exposedClip, opacity: 1, offset: 0 },
        { transform: liftedPosition, clipPath: exposedClip, opacity: 1, offset: .12 },
        { transform: liftedPosition, clipPath: exposedClip, opacity: 1, offset: .22 },
        { transform: offPosition, clipPath: seatedClip, opacity: 1, offset: .6 },
        { transform: offPosition, clipPath: seatedClip, opacity: 1, offset: .68 },
        { transform: onPosition, clipPath: seatedClip, opacity: 1, offset: 1 },
      ] : [
        { transform: onPosition, clipPath: seatedClip, opacity: 1, offset: 0 },
        { transform: offPosition, clipPath: seatedClip, opacity: 1, offset: .32 },
        { transform: offPosition, clipPath: seatedClip, opacity: 1, offset: .4 },
        { transform: liftedPosition, clipPath: exposedClip, opacity: 1, offset: .8 },
        { transform: liftedPosition, clipPath: exposedClip, opacity: 1, offset: .88 },
        { transform: liftedPosition, clipPath: exposedClip, opacity: 0, offset: 1 },
      ];
      const animation = keyImage.animate(frames, { duration: 2400, easing: 'linear', fill: 'forwards' });
      // The display switches off after turning the key, before pulling it out.
      const switchTimer = !inserting ? window.setTimeout(setIgnition, 780) : 0;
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
