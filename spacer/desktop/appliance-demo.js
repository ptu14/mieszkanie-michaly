// The close-up operates the actual kitchen mechanism and shares its saved state.
export function applianceDemo(home, camera, menu) {
  const get = id => document.getElementById(id);
  const dialog = get('appliance'), launch = get('show-appliance');
  const button = get('appliance-toggle'), status = get('appliance-state');
  const front = home.root.getObjectByName('Thermomix_Front');
  const tray = home.root.getObjectByName('Thermomix_Taca');
  const previous = camera.clone();
  function resize() {
    if (!dialog.open) return;
    camera.aspect = innerWidth/innerHeight;
    camera.fov = Math.max(52, 360/Math.PI * Math.atan(.46/camera.aspect));
    camera.updateProjectionMatrix();
  }
  function update() {
    if (!dialog.open) return;
    const opening = front.userData.target;
    const lift = front.userData.progress, slide = tray.userData.progress;
    const label = opening
      ? lift < 1 ? 'Podnoszenie frontu' : slide < 1 ? 'Wysuwanie podstawki' : 'Na blacie'
      : slide > 0 ? 'Wsuwanie podstawki' : lift > 0 ? 'Opuszczanie frontu' : 'Schowany w szafce';
    const action = opening ? 'Schowaj' : 'Wysuń';
    if (status.textContent !== label) status.textContent = label;
    if (button.textContent !== action) button.textContent = action;
  }
  function show() {
    if (launch.disabled) return;
    previous.copy(camera);
    menu.hidden = true;
    camera.position.set(28.97,1.36,-4.11);
    camera.lookAt(29.88,1.01,-3.32);
    dialog.showModal();
    resize();
    update();
  }
  launch.disabled = !front || !tray;
  launch.onclick = show;
  button.onclick = () => {
    home.toggleDoor({kind:'cabinet',ref:front});
    update();
  };
  dialog.onkeydown = event => {
    if (event.code === 'KeyE' && !event.repeat) button.click();
  };
  get('appliance-close').onclick = () => dialog.close();
  dialog.onclose = () => {
    camera.copy(previous);
    camera.aspect = innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    menu.hidden = false;
    launch.focus({preventScroll:true});
  };
  return {show, update, resize, active: () => dialog.open};
}
