// Keyboard + mouse input, polled once per frame by the game loop.
// Keys are tracked by code so layouts do not matter; the mouse steers the
// skiff toward the cursor and fires while held. Nothing here draws.

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 640, y: 360, down: false, rightDown: false, movedAt: 0, active: false, clicked: false };

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
  }
  function onKeyUp(e) {
    keys.delete(e.code);
  }
  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 1280;
    mouse.y = ((e.clientY - rect.top) / rect.height) * 720;
    mouse.movedAt = performance.now();
    mouse.active = true;
  }
  function onMouseDown(e) {
    if (e.button === 2) mouse.rightDown = true;
    else {
      mouse.down = true;
      mouse.clicked = true;
    }
  }
  function onMouseUp(e) {
    if (e.button === 2) mouse.rightDown = false;
    else mouse.down = false;
  }
  function onContextMenu(e) {
    e.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', onContextMenu);

  return {
    keys,
    mouse,
    isDown(code) {
      return keys.has(code);
    },
    // A fresh click edge: menus act on the press, not on a held button,
    // so holding fire through a wave-clear never picks a card by accident.
    consumeClick() {
      if (mouse.clicked) {
        mouse.clicked = false;
        return true;
      }
      return false;
    },
    // A key pressed since the last consume: used for menus, not movement.
    consume(code) {
      if (keys.has(code)) {
        keys.delete(code);
        return true;
      }
      return false;
    },
    anyMoveKey() {
      return (
        keys.has('ArrowLeft') || keys.has('KeyA') ||
        keys.has('ArrowRight') || keys.has('KeyD') ||
        keys.has('ArrowUp') || keys.has('KeyW') ||
        keys.has('ArrowDown') || keys.has('KeyS')
      );
    },
  };
}
