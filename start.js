const { execSync, spawn } = require('child_process');
const path = require('path');

const cwd = 'A:\\altsshop';
const child = spawn('npx', ['next', 'dev'], { cwd, shell: true, stdio: 'inherit' });
child.on('error', (err) => console.error(err));
