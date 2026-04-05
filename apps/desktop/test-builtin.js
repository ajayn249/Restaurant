try {
  const resolved = require.resolve('electron');
  console.log('Resolved to:', resolved);
} catch(e) {
  console.log('Cannot resolve (good - means built-in):', e.code);
}
const e = require('electron');
console.log('type:', typeof e);
console.log('has app:', !!e.app);
if(e.app) {
  console.log('SUCCESS! Electron API works!');
  e.app.quit();
} else {
  console.log('FAIL: app undefined');
  process.exit(1);
}
