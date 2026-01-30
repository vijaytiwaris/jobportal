// Service Worker Registration Utility

export const registerServiceWorker = (): void => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const swUrl = `${process.env.PUBLIC_URL || ''}/service-worker.js`;
      const enablePWA = process.env.REACT_APP_ENABLE_PWA !== 'false';

      if (process.env.NODE_ENV === 'production' && enablePWA) {
        // Register service worker in production
        registerValidSW(swUrl);
      } else if (process.env.NODE_ENV === 'development' && enablePWA) {
        // Optional: Register in development for testing (can be disabled)
        // Uncomment the line below to enable service worker in development
        // registerValidSW(swUrl);
        console.log('[PWA] Service Worker is available. Set REACT_APP_ENABLE_PWA=true to enable in development.');
      } else {
        console.log('[PWA] Service Worker registration is disabled');
      }
    });
  } else {
    console.log('[PWA] Service Workers are not supported in this browser');
  }
};

const registerValidSW = (swUrl: string): void => {
  navigator.serviceWorker
    .register(swUrl)
    .then((registration) => {
      console.log('[PWA] Service Worker registered successfully:', registration);

      registration.onupdatefound = () => {
        const installingWorker = registration.installing;
        if (installingWorker == null) {
          return;
        }

        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              // New content available, show update notification
              console.log('[PWA] New content available; please refresh.');
              // You can trigger a UI update notification here
            } else {
              // Content cached for offline use
              console.log('[PWA] Content cached for offline use.');
            }
          }
        };
      };
    })
    .catch((error) => {
      console.error('[PWA] Service Worker registration failed:', error);
    });
};

export const unregisterServiceWorker = (): void => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error('[PWA] Service Worker unregistration failed:', error);
      });
  }
};

// Check for updates
export const checkForUpdates = (): void => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.update();
    });
  }
};

