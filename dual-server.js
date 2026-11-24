const { spawn } = require('child_process');
const http = require('http');

console.log('Starting ByteBeats production server on port 3000...');

const nextApp = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', '3000'], {
  stdio: 'inherit',
  shell: true
});

setTimeout(() => {
  const proxy = http.createServer((req, res) => {
    const options = {
      hostname: '127.0.0.1',
      port: 3000,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: 'localhost:3000' },
    };
    const proxyReq = http.request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    });
    proxyReq.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'text/plain' });
      res.end('ByteBeats server starting up, please refresh...');
    });
    req.pipe(proxyReq, { end: true });
  });

  proxy.listen(3001, '0.0.0.0', () => {
    console.log('ByteBeats is live on BOTH http://localhost:3000 and http://localhost:3001');
  });
}, 1500);

process.on('SIGINT', () => {
  nextApp.kill();
  process.exit();
});
