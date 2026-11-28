/* Camera state and hybrid camera controls. */
export function createCameraController(THREE, camera, canvas) {
  let mode = 'administrative';
  let target = new THREE.Vector3(0, 1, 0);
  let yaw = 0.72;
  let pitch = 0.72;
  let distance = 48;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  function administrative() {
    mode = 'administrative';
    target.set(0, 1, 0);
    yaw = 0.72; pitch = 0.72; distance = 48;
  }

  function nearAnimal(position) {
    mode = 'near';
    target.copy(position); target.y += 1.2;
    yaw = 0.35; pitch = 0.5; distance = 9;
  }

  function update() {
    const cy = Math.cos(pitch);
    camera.position.set(
      target.x + Math.sin(yaw) * cy * distance,
      target.y + Math.sin(pitch) * distance,
      target.z + Math.cos(yaw) * cy * distance
    );
    camera.lookAt(target);
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true; lastX = event.clientX; lastY = event.clientY;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    lastX = event.clientX; lastY = event.clientY;
    yaw -= dx * 0.006;
    pitch = Math.max(0.12, Math.min(1.35, pitch + dy * 0.005));
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('wheel', (event) => {
    event.preventEvent?.();
    distance = Math.max(mode === 'near' ? 4 : 18, Math.min(mode === 'near' ? 18 : 72, distance + event.deltaY * 0.025));
  }, { passive: true });

  return { mode: () => mode, setAdministrative: administrative, setNearAnimal: nearAnimal, update };
}
