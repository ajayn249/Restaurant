const e = require('electron');
console.log('electron type:', typeof e);
console.log('has app:', !!e.app);
if (e.app) {
  e.app.whenReady().then(() => { console.log('ELECTRON APP READY'); e.app.quit(); });
} else {
  console.log('FAILED: electron.app is undefined');
  process.exit(1);
}
