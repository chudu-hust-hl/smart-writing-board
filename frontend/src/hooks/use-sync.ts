import { useEffect, useCallback } from 'react';
import { syncService } from '../services/sync/syncService';

export function useSyncOnReconnect() {
  const handleSync = useCallback(async () => {
    if (!navigator.onLine) return;

    try {
      const status = syncService.getSyncStatus();
      
      if (status.hasOfflineData) {
        console.log('📤 Syncing offline data...', status.counts);
        
        const result = await syncService.syncAllData();
        
        if (result.boards > 0 || result.strokes > 0 || result.playbacks > 0) {
          console.log('✅ Sync completed:', result);
        }
        
        if (result.errors.length > 0) {
          console.error('⚠️ Sync errors:', result.errors);
        }
      }
    } catch (error) {
      console.error('❌ Sync failed:', error);
    }
  }, []);

  useEffect(() => {
    // Sync when component mounts if online
    if (navigator.onLine) {
      handleSync();
    }

    // Listen for online event
    window.addEventListener('online', handleSync);
    
    // Listen for custom sync event from service worker
    window.addEventListener('sync-offline-data', handleSync);

    return () => {
      window.removeEventListener('online', handleSync);
      window.removeEventListener('sync-offline-data', handleSync);
    };
  }, [handleSync]);

  return { syncNow: handleSync };
}

export function useServiceWorkerMessages() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'SYNC_OFFLINE_DATA') {
        window.dispatchEvent(new CustomEvent('sync-offline-data'));
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);

    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, []);
}