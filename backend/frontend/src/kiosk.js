/**
 * Kiosk Mode for Fast Food POS
 * Enables desktop-like application experience
 */

(function() {
  'use strict';

  // ============================================
  // 1. FULLSCREEN BUTTON & API
  // ============================================

  let fullscreenButton = null;

  function createFullscreenButton() {
    const button = document.createElement('button');
    button.id = 'kiosk-fullscreen-btn';
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
      </svg>
      <span>To'liq ekran</span>
    `;
    button.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      background: linear-gradient(135deg, #FF5C35, #FF4517);
      color: white;
      border: none;
      border-radius: 12px;
      font-family: 'Inter', sans-serif;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(255, 92, 53, 0.4);
      transition: all 0.2s ease;
    `;
    document.body.appendChild(button);
    return button;
  }

  function updateFullscreenButtonVisibility() {
    if (!fullscreenButton) return;
    const isOrderPage = window.location.pathname === '/buyurtma' || window.location.pathname.startsWith('/buyurtma/');
    if (document.fullscreenElement || isOrderPage) {
      fullscreenButton.style.display = 'none';
    } else {
      fullscreenButton.style.display = 'flex';
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log('Fullscreen error:', err);
      });
    }
  }

  function initFullscreen() {
    fullscreenButton = createFullscreenButton();
    fullscreenButton.addEventListener('click', toggleFullscreen);

    document.addEventListener('fullscreenchange', updateFullscreenButtonVisibility);
    window.addEventListener('popstate', updateFullscreenButtonVisibility);
    updateFullscreenButtonVisibility();
  }

  // ============================================
  // 2. WAKE LOCK - Prevent screen from sleeping
  // ============================================

  let wakeLock = null;

  async function requestWakeLock() {
    if (!('wakeLock' in navigator)) {
      console.log('Wake Lock not supported');
      return;
    }
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        console.log('Wake Lock released');
      });
      console.log('Wake Lock acquired');
    } catch (err) {
      console.log('Wake Lock error:', err);
    }
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release();
      wakeLock = null;
    }
  }

  // Re-request wake lock when page becomes visible
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      requestWakeLock();
    }
  });

  // ============================================
  // 3. DISABLE RIGHT-CLICK CONTEXT MENU
  // ============================================

  document.addEventListener('contextmenu', (e) => {
    // Allow context menu in input/textarea/select fields
    const target = e.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) {
      return;
    }
    e.preventDefault();
  });

  // ============================================
  // 4. DISABLE TEXT SELECTION (outside inputs)
  // ============================================

  document.addEventListener('selectstart', (e) => {
    const target = e.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) {
      return;
    }
    e.preventDefault();
  });

  // ============================================
  // 5. DISABLE IMAGE DRAGGING
  // ============================================

  document.addEventListener('dragstart', (e) => {
    if (e.target.tagName === 'IMG') {
      e.preventDefault();
    }
  });

  // ============================================
  // 6. DISABLE SCROLLING (prevent body scroll)
  // ============================================

  document.addEventListener('wheel', (e) => {
    // Allow scrolling inside specific scrollable containers if needed
    const target = e.target;
    const scrollableContainer = target.closest('.overflow-y-auto, .overflow-auto');
    if (scrollableContainer) {
      return; // Allow scroll in designated containers
    }
    // Prevent page scroll
    if (!target.tagName.match(/INPUT|TEXTAREA|SELECT/i)) {
      e.preventDefault();
    }
  }, { passive: false });

  // ============================================
  // 7. KEYBOARD SHORTCUTS PREVENTION
  // ============================================

  document.addEventListener('keydown', (e) => {
    // Prevent F5 refresh
    if (e.key === 'F5') {
      e.preventDefault();
      return;
    }
    // Prevent Ctrl+R / Cmd+R refresh
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
      e.preventDefault();
      return;
    }
    // Prevent Ctrl+L / Cmd+L (address bar - some browsers)
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
      e.preventDefault();
      return;
    }
    // Prevent F11 (let user use our fullscreen button)
    if (e.key === 'F11') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
  });

  // ============================================
  // 8. PREVENT ACCIDENTAL PAGE NAVIGATION
  // ============================================

  window.addEventListener('beforeunload', (e) => {
    // Show confirmation dialog (browser may still block)
    e.preventDefault();
    e.returnValue = '';
  });

  // ============================================
  // INITIALIZATION
  // ============================================

  function init() {
    initFullscreen();
    requestWakeLock();
    console.log('Kiosk mode initialized');
  }

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
