// 12/11: Journey to the West - desktop shell (Electron)
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

app.setName('12-11 Journey to the West');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-component-update'); // the game never needs the internet

// Only one copy of the game at a time
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
function createWindow() {
  const startFull = process.argv.includes('--fullscreen') || process.env.SteamDeck === '1';
  win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 640, minHeight: 360,
    useContentSize: true, backgroundColor: '#0b0616', show: false,
    title: '12/11: Journey to the West', autoHideMenuBar: true, fullscreen: startFull,
    icon: path.join(__dirname, 'game', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, devTools: !app.isPackaged }
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
  win.once('ready-to-show', () => win.show());

  // F11 or Alt+Enter toggles fullscreen
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // Never navigate away from the game; open outside links in the real browser
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
