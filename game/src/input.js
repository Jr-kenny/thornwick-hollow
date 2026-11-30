// Keyboard and mouse input: WASD or arrows move, Shift sprints, E gathers,
// F eats, C opens crafting, B cycles building, number keys eat from the hotbar.
export function makeInput(canvas) {
  const input = {
    left: false, right: false, up: false, down: false, sprint: false,
    mouseX: 0, mouseY: 0, clicked: false, gather: false, eat: false,
    craftToggle: false, buildCycle: false, use: false, restart: false, hotbar: -1,
  };
  const keys = {
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  };
  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) input[keys[e.code]] = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = true;
    if (e.code === 'KeyE') input.gather = true;
    if (e.code === 'KeyF') input.eat = true;
    if (e.code === 'KeyC') input.craftToggle = true;
    if (e.code === 'KeyB') input.buildCycle = true;
    if (e.code === 'Space') { input.use = true; e.preventDefault(); }
    if (e.code === 'KeyR') input.restart = true;
    if (e.code.startsWith('Digit')) input.hotbar = Number(e.code.slice(5)) - 1;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (keys[e.code]) input[keys[e.code]] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', () => { input.clicked = true; });
  return input;
}

// Read and clear the one-frame action flags.
export function takeActions(input) {
  const actions = {
    clicked: input.clicked, gather: input.gather, eat: input.eat,
    craftToggle: input.craftToggle, buildCycle: input.buildCycle,
    use: input.use, restart: input.restart, hotbar: input.hotbar,
  };
  input.clicked = false;
  input.gather = false;
  input.eat = false;
  input.craftToggle = false;
  input.buildCycle = false;
  input.use = false;
  input.restart = false;
  input.hotbar = -1;
  return actions;
}
