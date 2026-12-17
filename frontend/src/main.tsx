import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n/config"; // Initialize i18n
import { registerServiceWorkerUpdate } from "./utils/pwa";

const chunkRecoveryKey = "vite-chunk-recovery-at";

window.addEventListener("vite:preloadError", (event: Event) => {
  const lastRecovery = Number(sessionStorage.getItem(chunkRecoveryKey) || 0);
  if (Date.now() - lastRecovery < 60_000) return;

  event.preventDefault();
  sessionStorage.setItem(chunkRecoveryKey, String(Date.now()));

  const reload = () => window.location.reload();
  const clearStaleAppCache = async () => {
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }

    if ("caches" in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith("workbox-precache"))
          .map((name) => caches.delete(name))
      );
    }
  };

  void clearStaleAppCache().then(reload, (error: unknown) => {
    console.error("Could not clear stale app cache after a chunk load failure", error);
    reload();
  });
});

// Register service worker update listener
registerServiceWorkerUpdate();

// Render ứng dụng
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
