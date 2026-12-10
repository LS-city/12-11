// Copies the web game into desktop/game so Electron can ship it.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'game');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const item of ['index.html', 'icon.png', 'icon.ico', 'js', 'fonts']) fs.cpSync(path.join(root, item), path.join(out, item), { recursive: true });
console.log('Copied the game into', out);
