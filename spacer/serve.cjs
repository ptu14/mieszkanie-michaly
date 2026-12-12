const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const {X509Certificate} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const wifi = process.argv.includes('--wifi');
const port = Number(process.env.PORT || (wifi ? 8443 : 8080));
const address = (wifi ? 'https' : 'http') + '://127.0.0.1:' + port;
const quest = process.argv.includes('--quest');
const docs = path.resolve(__dirname, '../docs');
const types = {'.png':'image/png', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream'};
const files = ['index.html', 'vr/index.html', 'vr/main.js', 'shared.js', 'desktop.js', 'model/navigation.json', 'model/mieszkanie.glb', 'model/light.bin', 'model/garden.hdr', 'model/salon-light.png'];

function lanAddress() {
  const interfaces = os.networkInterfaces();
  const candidates = Object.values(interfaces).flat().filter(entry =>
    entry.family === 'IPv4' && !entry.internal &&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address));
  const requested = process.env.WIFI_IP;
  const selected = requested
    ? candidates.find(entry => entry.address === requested)
    : candidates.find(entry => interfaces.en0?.includes(entry)) ??
      (candidates.length === 1 ? candidates[0] : null);
  if (!selected) {
    throw new Error('Sprawdź połączenie Wi-Fi i ustaw WIFI_IP na adres komputera. Dostępne adresy IPv4: ' +
      candidates.map(entry => entry.address).join(', '));
  }
  return selected.address;
}

function localCertificate(ip) {
  // Keep the private key outside the web root and never change system trust.
  const dir = path.resolve(__dirname, '../tmp/https');
  fs.mkdirSync(dir, {recursive: true, mode: 0o700});
  const key = path.join(dir, 'server.key');
  const cert = path.join(dir, 'server.crt');
  const existing = fs.existsSync(cert) && new X509Certificate(fs.readFileSync(cert));
  if (!fs.existsSync(key) || !existing || !existing.checkIP(ip) ||
      Date.parse(existing.validTo) < Date.now() + 86400000) {
    const openssl = fs.existsSync('/opt/homebrew/bin/openssl') ? '/opt/homebrew/bin/openssl' : 'openssl';
    execFileSync(openssl, ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1',
      '-nodes', '-days', '90', '-subj', '/CN=Mieszkanie 108', '-keyout', key, '-out', cert,
      '-addext', 'basicConstraints=critical,CA:FALSE', '-addext', 'extendedKeyUsage=serverAuth',
      '-addext', 'subjectAltName=IP:' + ip + ',IP:127.0.0.1,DNS:localhost']);
    fs.chmodSync(key, 0o600);
  }
  return {key: fs.readFileSync(key), cert: fs.readFileSync(cert)};
}

function adb(...args) {
  const local = path.join(process.env.HOME || '', 'Library/Android/sdk/platform-tools/adb');
  const bin = process.env.ADB || (fs.existsSync(local) ? local : 'adb');
  return execFileSync(bin, args, {encoding: 'utf8'}).trim();
}

function serve(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const url = new URL(address + req.url);
  if (url.pathname === '/favicon.ico') return res.writeHead(204).end();
  if (url.pathname === '/vr') {
    res.writeHead(302, {Location: '/vr/'}).end();
    return;
  }
  const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
  if (!files.includes(file)) return res.writeHead(404).end();
  const stream = fs.createReadStream(path.join(docs, file));
  stream.on('error', () => res.writeHead(404).end());
  res.setHeader('Content-Type', types[path.extname(file)]);
  stream.pipe(res);
}

function launchQuest() {
  const devices = adb('devices', '-l').split('\n').filter(row => /\sdevice\s/.test(row) && /quest/i.test(row));
  if (devices.length !== 1) throw new Error('Podłącz jednego Questa przez USB i zaakceptuj debugowanie w goglach.');
  const device = ['-s', devices[0].split(/\s/)[0]];
  const tcp = 'tcp:' + port;
  adb(...device, 'reverse', '--no-rebind', tcp, tcp);
  process.on('exit', () => {
    try { adb(...device, 'reverse', '--remove', tcp); } catch {}
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit());
  console.log('Adres w goglach', address + '/vr/');
  try {
    const result = adb(...device, 'shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', address + '/vr/', '-p', 'com.oculus.browser');
    if (/error/i.test(result)) throw new Error(result);
  } catch {
    console.log('Wpisz powyższy adres w przeglądarce gogli.');
  }
}

if (wifi) {
  const ip = lanAddress();
  const tls = localCertificate(ip);
  https.createServer(tls, serve).listen(port, ip, () => {
    console.log('Meta Quest 3  https://' + ip + ':' + port + '/vr/');
    console.log('Certyfikat lokalny SHA-256', new X509Certificate(tls.cert).fingerprint256);
  });
  https.createServer(tls, serve).listen(port, '127.0.0.1', () => {
    console.log('Spacer 3D  https://localhost:' + port + '/');
  });
} else http.createServer(serve).listen(port, '127.0.0.1', () => {
  console.log('Spacer 3D', address);
  if (quest) {
    try { launchQuest(); } catch (error) {
      console.error(error.message);
      process.exit(1);
    }
  }
});
