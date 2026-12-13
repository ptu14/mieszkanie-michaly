const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require('playwright-core');

function fakeXR() {
  // Exercise the real Three.js stereo render loop against an in-memory session.
  WebGL2RenderingContext.prototype.makeXRCompatible = async () => {};
  window.XRWebGLBinding = undefined;
  window.XRWebGLLayer = class {
    constructor(session,gl,options) { session.scale = options.framebufferScaleFactor; }
    framebuffer = null;
    framebufferWidth = 640;
    framebufferHeight = 320;
    getViewport(view) {
      return {x: view.eye === 'left' ? 0 : 320, y: 0, width: 320, height: 320};
    }
  };
  const views = ['left','right'].map((eye,i) => ({
    eye, transform: {matrix: [1,0,0,0, 0,1,0,0, 0,0,1,0, i*.064-.032,1.65,0,1]},
    projectionMatrix: [1,0,0,0, 0,1,0,0, 0,0,-1.002,-1, 0,0,-.07,0]
  }));
  class Session extends EventTarget {
    visibilityState = 'visible';
    inputSources = [];
    renderState = {};
    updateRenderState(state) { Object.assign(this.renderState, state); }
    async requestReferenceSpace(space) {
      if (space !== 'local-floor') throw Error('reference space');
      return {};
    }
    requestAnimationFrame(callback) {
      const session = this;
      return requestAnimationFrame(time => {
        const frame = {session, getPose: () => ({transform: {
          position: session.hand ?? {x:.32, y:1.28, z:-.13}, orientation: {x:0,y:0,z:0,w:1}
        }}), getViewerPose: () => ({views, transform: {
          position: {x:0, y:1.65, z:0}, orientation: {x:0, y:0, z:0, w:1}
        }})};
        callback(time, frame);
        if (session.trigger) {
          session.trigger = false;
          session.dispatchEvent(Object.assign(new Event('selectstart'), {frame,inputSource:session.inputSources[0]}));
        }
        window.framesXR++;
      });
    }
    cancelAnimationFrame(id) { cancelAnimationFrame(id); }
    async end() { this.dispatchEvent(new Event('end')); }
  }
  Object.defineProperty(navigator, 'xr', {value: {
    isSessionSupported: async mode => mode === 'immersive-vr',
    async requestSession(mode, options) {
      if (mode !== 'immersive-vr' || !options.requiredFeatures.includes('local-floor')) throw Error('XR options');
      window.framesXR = 0;
      return window.sessionXR = new Session();
    }
  }});
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-unsafe-swiftshader']
  });
  const errors = [];
  try {
    const page = await browser.newPage({viewport: {width: 900, height: 620}});
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    const base = 'https://walk.test/mieszkanie/';
    await page.route('https://walk.test/**', route => {
      const pathName = new URL(route.request().url()).pathname;
      const file = path.resolve(__dirname, '../../docs', pathName.slice('/mieszkanie/'.length).replace(/(^|\/)$/, '$1index.html'));
      return fs.existsSync(file) && fs.statSync(file).isFile() ? route.fulfill({path:file}) : route.fulfill({status:404});
    });
    await page.goto(base);
    await page.locator('#play:enabled').waitFor();
    const finishes = () => page.evaluate(() => JSON.parse(localStorage.getItem('mieszkanie-materialy-v1')));
    const pressed = selector => page.getAttribute(selector, 'aria-pressed');
    await page.click('#show-electric');
    assert.equal(await pressed('#show-electric'), 'true');
    assert.ok(await page.isVisible('#legend'));
    assert.equal(await page.locator('#legend li').count(), 12);
    await page.click('#show-electric');
    assert.ok(await page.isHidden('#legend'));
    await page.click('#samples');
    assert.equal(await page.locator('#swatches button').count(),7);
    await page.click('[data-color="#789399"]');
    await page.click('[data-kind=wood]');
    await page.click('[data-color="#7f5f4b"]');
    await page.selectOption('#surface','szafaHol');
    await page.click('[data-color="#49352c"]');
    await page.selectOption('#surface','hol2');
    assert.equal(await page.inputValue('#paint'),'#49352c');
    await page.click('[data-color="#c4aa85"]');
    await page.selectOption('#surface','szafaHol');
    assert.equal(await page.textContent('#finish-name'),'Różne wykończenia');
    assert.deepEqual(await finishes(),{mayo:'#789399',rtv:'#7f5f4b',hol1:'#49352c',hol2:'#c4aa85',hol3:'#49352c'});
    await page.click('#original');
    await page.click('[data-kind=wall]');
    await page.fill('#hex','908070');
    await page.press('#hex','Enter');
    assert.deepEqual(await finishes(),{mayo:'#789399',rtv:'#7f5f4b',salon:'#908070'});
    await page.click('#finish-done');
    await page.locator('#play').click();
    await page.waitForFunction(() => document.pointerLockElement);
    await page.evaluate(() => document.dispatchEvent(new MouseEvent('mousemove', {movementX:88, movementY:144})));
    await page.waitForFunction(() => document.querySelector('#action').textContent.includes('Krzesło 1'));
    await page.keyboard.press('g');
    await page.keyboard.press('r');
    await page.keyboard.press('g');
    await page.keyboard.press('x');
    assert.equal(await pressed('#electric'), 'true');
    await page.keyboard.press('x');
    assert.equal(await pressed('#electric'), 'false');
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('mieszkanie-interaktywne-v1')));
    await page.evaluate(() => document.dispatchEvent(new MouseEvent('mousemove', {movementX:-645,movementY:-176})));
    await page.waitForFunction(() => document.querySelector('#action').textContent.includes('Witryna'));
    await page.keyboard.press('e');
    await page.waitForFunction(() => document.querySelector('#action').textContent.includes('Zamknij'));
    const layout = await saved();
    assert.ok(layout.cabinets.Witryna_03);
    assert.ok(layout.furniture.Krzeslo_01.position[0] > 29.3);
    assert.ok(layout.furniture.Krzeslo_01.rotation > .25);
    await page.keyboard.press('k');
    await page.locator('#palette:visible').waitFor();
    await page.click('#original');
    assert.deepEqual(await finishes(),{mayo:'#789399',rtv:'#7f5f4b'});
    await page.click('#finish-done');
    await page.waitForFunction(() => document.pointerLockElement);
    await page.waitForFunction(() => document.querySelector('#action').textContent.includes('Zamknij'));
    await page.evaluate(() => document.exitPointerLock());
    await page.locator('#quest').click();
    await page.waitForURL(base + 'vr/');
    await page.waitForFunction(() => document.querySelector('#error').textContent.includes('gogli'));
    await page.click('#samples:enabled');
    assert.equal(await page.inputValue('#paint'),'#789399');
    await page.click('#finish-done');
    await page.addInitScript(fakeXR);
    await page.reload();
    for (let i=0; i<2; i++) {
      if (i) await page.locator('#sharp').check();
      await page.locator('#play:enabled').click();
      await page.waitForFunction(() => window.framesXR >= 3);
      assert.equal(await page.evaluate(() => window.sessionXR.scale),i ? 1 : .8);
      if (!i) {
        await page.evaluate(() => {
          window.sessionXR.inputSources = [{
            handedness:'right',targetRayMode:'tracked-pointer',targetRaySpace:{},
            gamepad:{axes:[0,0,0,0],buttons:{5:{pressed:true}}}
          }];
          window.sessionXR.trigger = true;
        });
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('mieszkanie-materialy-v1')).mayo === '#984c30');
        await page.evaluate(() => {
          window.sessionXR.inputSources = [{
            handedness:'left',targetRayMode:'tracked-pointer',targetRaySpace:{},
            gamepad:{axes:[0,0,0,0],buttons:{4:{pressed:true}}}
          }];
        });
        await page.waitForFunction(() => document.querySelector('#show-electric').getAttribute('aria-pressed') === 'true');
      }
      await page.evaluate(() => window.sessionXR.end());
      await page.locator('#play:enabled').waitFor();
    }
    assert.deepEqual(await saved(), layout);
    await page.click('#samples');
    await page.click('#reset-finishes');
    assert.equal(await finishes(),null);
    assert.deepEqual(await saved(),layout);
    await page.click('#finish-done');
    await page.locator('#reset').click();
    await page.waitForFunction(() => !localStorage.getItem('mieszkanie-interaktywne-v1'));
    await page.goto(base+'?pokaz=thermomix');
    await page.click('#appliance-toggle');
    await page.waitForFunction(() => document.querySelector('#appliance-state').textContent === 'Na blacie');
    assert.ok((await saved()).cabinets.Thermomix_Taca);
    await page.keyboard.press('e');
    await page.waitForFunction(() => document.querySelector('#appliance-state').textContent === 'Schowany w szafce');
    await page.keyboard.press('Escape');
    await page.click('#quest');
    await page.waitForURL(base+'vr/?pokaz=thermomix');
    await page.click('#play:enabled');
    await page.waitForFunction(() => window.framesXR >= 3);
    await page.evaluate(() => {
      window.sessionXR.hand = {x:0, y:1.1, z:-.13};
      window.sessionXR.inputSources = [{
        handedness:'right',targetRayMode:'tracked-pointer',targetRaySpace:{},
        gamepad:{axes:[0,0,0,0],buttons:{}}
      }];
      window.sessionXR.trigger = true;
    });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('mieszkanie-interaktywne-v1')).cabinets.Thermomix_Taca);
    assert.ok((await saved()).cabinets.Thermomix_Front);
    await page.evaluate(() => window.sessionXR.end());
    await page.goto(new URL('file://' + path.resolve(__dirname,'../../output/Spacer projektanta 3D.html')).href);
    await page.locator('#play:enabled').waitFor();
    assert.equal(await page.locator('#quest').count(), 0);
    await page.click('#show-appliance');
    assert.ok(await page.isVisible('#appliance-toggle'));
    assert.deepEqual(errors, []);
    console.log('PASS desktop, finishes, electrical layer, chair, cabinet, VR palette and electrical toggle, stereo XR, reset, Thermomix on desktop, XR and offline');
  } finally {
    if (errors.length) console.error(errors);
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
