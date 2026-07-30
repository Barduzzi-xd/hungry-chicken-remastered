HC.Input = (() => {
  const keys = {};
  const justPressed = {};
  let _anyPressed = false;
  let _anyJust = false;

  document.addEventListener('keydown', e => {
    const k = e.key;
    if (!keys[k]) justPressed[k] = true;
    keys[k] = true;
    _anyPressed = true;
    _anyJust = true;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
  });
  document.addEventListener('keyup', e => {
    keys[e.key] = false;
  });

  let mouseDown = false;
  let mouseJust = false;
  let mouseX = 0, mouseY = 0;
  let touchActive = false;
  let touchJust = false;

  document.addEventListener('mousedown', e => {
    mouseDown = true; mouseJust = true; _anyJust = true;
    mouseX = e.clientX; mouseY = e.clientY;
  });
  document.addEventListener('mouseup', () => { mouseDown = false; });
  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  document.addEventListener('touchstart', e => {
    touchActive = true; touchJust = true; _anyJust = true;
    const t = e.touches[0];
    mouseX = t.clientX; mouseY = t.clientY;
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchend', e => {
    touchActive = false;
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchmove', e => {
    const t = e.touches[0];
    mouseX = t.clientX; mouseY = t.clientY;
    e.preventDefault();
  }, { passive: false });

  function isDown(key) { return !!keys[key]; }
  function isJustPressed(key) { return !!justPressed[key]; }
  function isMouseDown() { return mouseDown || touchActive; }
  function isMouseJust() { return mouseJust || touchJust; }

  function isJump() {
    return isDown('w') || isDown('W') || isDown('ArrowUp') || isDown(' ') || mouseDown || touchActive;
  }

  function justJump() {
    return isJustPressed('w') || isJustPressed('W') || isJustPressed('ArrowUp') || isJustPressed(' ') || mouseJust || touchJust;
  }

  function clearFrame() {
    for (const k in justPressed) justPressed[k] = false;
    mouseJust = false;
    touchJust = false;
    _anyJust = false;
    _anyPressed = false;
  }

  function getMousePos(canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (mouseX - rect.left) * scaleX,
      y: (mouseY - rect.top) * scaleY
    };
  }

  return { isDown, isJustPressed, isMouseDown, isMouseJust, isJump, justJump,
           clearFrame, getMousePos, keys: () => keys };
})();
