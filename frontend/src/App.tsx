import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/home-page";
import BoardPage from "./pages/board-page";
import PlaybackPage from "./pages/playback-page";
import PlaybackDetailPage from "./pages/playback-detail-page";
import NotFound from "./pages/notfound";
import { useSyncOnReconnect, useServiceWorkerMessages } from "./hooks/use-sync";
import { useOfflineStatus } from "./hooks/use-offline-status";
import "./styles/App.css";

function App() {
  // Enable automatic sync when reconnecting
  useSyncOnReconnect();
  
  // Listen for service worker messages
  useServiceWorkerMessages();
  
  // Monitor online/offline status
  const { isOnline, wasOffline } = useOfflineStatus();

  return (
    <>
      {/* Offline indicator */}
      {!isOnline && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: '#ff9800',
          color: 'white',
          padding: '8px 16px',
          textAlign: 'center',
          zIndex: 9999,
          fontSize: '14px',
          fontWeight: '600'
        }}>
          📱 Đang làm việc offline
        </div>
      )}
      
      {/* Reconnected notification */}
      {isOnline && wasOffline && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: '#4caf50',
          color: 'white',
          padding: '8px 16px',
          textAlign: 'center',
          zIndex: 9999,
          fontSize: '14px',
          fontWeight: '600',
          animation: 'slideDown 0.3s ease-out'
        }}>
          🌐 Đã kết nối lại - Đang đồng bộ dữ liệu...
        </div>
      )}

      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/board" element={<BoardPage />} />
          <Route path="/playback" element={<PlaybackPage />} />
          <Route path="/playback/watch" element={<PlaybackDetailPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
