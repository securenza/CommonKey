// Cypress support file
// Import custom commands
import './commands';

// Ensure SW caching doesn't interfere with tests
Cypress.on('window:load', (win) => {
  if (win && 'serviceWorker' in win.navigator) {
    win.navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
  }
});