try {
  const resolved = require.resolve('electron');
  console.log('Resolved electron to:', resolved);
} catch(e) {
  console.log('Cannot resolve:', e.message);
}
