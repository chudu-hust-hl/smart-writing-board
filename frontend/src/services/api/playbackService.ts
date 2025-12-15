import axiosInstance from './axios';
import { ENDPOINTS } from './config';
import type { CreatePlaybackDto, Playback, PlaybackStats, SyncPlaybackDto, SyncResult } from './types';


export class PlaybackService {
  async createPlayback(data: CreatePlaybackDto): Promise<Playback> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.PLAYBACK, data);
      return response.data;
    } catch (error) {
      console.error('Failed to create playback:', error);
      throw error;
    }
  }

  async getAllPlaybacks(): Promise<Playback[]> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.PLAYBACK);
      return response.data;
    } catch (error) {
      console.error('Failed to get playbacks:', error);
      throw error;
    }
  }

  async syncOfflinePlaybacks(data: SyncPlaybackDto): Promise<SyncResult> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.PLAYBACK_SYNC, data);
      return response.data;
    } catch (error) {
      console.error('Failed to sync playback data:', error);
      throw error;
    }
  }

  async getPlaybackStats(): Promise<PlaybackStats> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.PLAYBACK_STATS);
      return response.data;
    } catch (error) {
      console.error('Failed to get playback statistics:', error);
      throw error;
    }
  }

  async startPlaybackSession(boardId: string, shareLinkId?: string): Promise<Playback> {
    const deviceInfo = this.getDeviceInfo();
    
    return this.createPlayback({
      boardId,
      shareLinkId,
      deviceInfo,
      status: 'started',
      isOffline: !navigator.onLine,
    });
  }

  private getDeviceInfo(): string {
    const platform = navigator.platform;
    const userAgent = navigator.userAgent;
    
    if (/iPad|iPhone|iPod/.test(userAgent)) {
      return 'iOS Mobile';
    } else if (/Android/.test(userAgent)) {
      if (/Mobile/.test(userAgent)) {
        return 'Android Mobile';
      } else {
        return 'Android Tablet';
      }
    } else if (/Windows/.test(platform)) {
      return 'Windows Desktop';
    } else if (/Mac/.test(platform)) {
      return 'macOS Desktop';
    } else {
      return 'Unknown Device';
    }
  }

  storeOfflinePlayback(playbackData: CreatePlaybackDto): void {
    try {
      const offlineData = JSON.parse(localStorage.getItem('offlinePlaybacks') || '[]');
      offlineData.push({
        ...playbackData,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('offlinePlaybacks', JSON.stringify(offlineData));
    } catch (error) {
      console.error('Failed to store offline playback:', error);
    }
  }

  async syncAllOfflinePlaybacks(): Promise<SyncResult | null> {
    try {
      const offlineData = JSON.parse(localStorage.getItem('offlinePlaybacks') || '[]');
      if (offlineData.length === 0) {
        return null;
      }

      const result = await this.syncOfflinePlaybacks({ playbacks: offlineData });
      
      localStorage.removeItem('offlinePlaybacks');
      
      return result;
    } catch (error) {
      console.error('Failed to sync offline playbacks:', error);
      throw error;
    }
  }
}

export const playbackService = new PlaybackService();