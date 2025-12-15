import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";

// Service Worker registration with mobile support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js", { scope: "/" })
      .then((registration) => {
        console.log("✅ Service Worker registered successfully");

        // Check for updates periodically
        setInterval(() => {
          registration.update();
        }, 60000); // Check every minute

        // Listen for updates
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                // New service worker available, prompt user to refresh
                if (confirm("Có phiên bản mới! Tải lại trang để cập nhật?")) {
                  newWorker.postMessage({ type: "SKIP_WAITING" });
                  window.location.reload();
                }
              }
            });
          }
        });

        // Register background sync (if supported)
        if ('sync' in registration) {
          (registration as any).sync.register("sync-offline-data").catch((err: Error) => {
            console.log("Background sync not supported:", err);
          });
        }

        // Request persistent storage for mobile
        if (navigator.storage && navigator.storage.persist) {
          navigator.storage.persist().then((persistent) => {
            if (persistent) {
              console.log("✅ Storage will not be cleared automatically");
            }
          });
        }
      })
      .catch((err) => {
        console.error("❌ Service Worker registration failed:", err);
      });

    // Listen for messages from service worker
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "SYNC_OFFLINE_DATA") {
        // Trigger sync in the app
        window.dispatchEvent(new CustomEvent("sync-offline-data"));
      }
    });

    // Handle online/offline events
    window.addEventListener("online", () => {
      console.log("🌐 Back online");
      window.dispatchEvent(new CustomEvent("sync-offline-data"));
    });

    window.addEventListener("offline", () => {
      console.log("📱 Working offline");
    });
  });

  // Reload when service worker takes control
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
