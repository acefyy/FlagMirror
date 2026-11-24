const { spawn } = require('child_process');
const path = require('path');

console.log('\n🚩 Starting FlagGuard Interactive Demo...\n');

// 1. Run flagguard scan
const scanProcess = spawn('node', [
  path.resolve('packages/cli/dist/index.js'),
  'scan',
  path.resolve('demo-app/src')
], { stdio: 'inherit' });

scanProcess.on('close', (code) => {
  console.log('\n🚀 Starting demo web application on http://localhost:3000 ...\n');
  const server = spawn('node', [path.resolve('demo-app/server.js')], { stdio: 'inherit' });
});
