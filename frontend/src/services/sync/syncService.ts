import { boardService, type SyncOfflineDataDto, type SyncPlaybackDto } from '../api';
import { playbackService } from '../api/playbackService';

export interface OfflineStroke {
  id: string;
  boardId: string;
  strokes: any[];
  timestamp: string;
  synced: boolean;
}

export interface OfflinePlayback {
  id: string;
  boardId: string;
  deviceInfo: string;
  durationWatched?: number;
  status: 'started' | 'paused' | 'completed';
  timestamp: string;
  synced: boolean;
}

export class SyncService {
  private readonly OFFLINE_STROKES_KEY = 'offlineStrokes';
  private readonly OFFLINE_PLAYBACKS_KEY = 'offlinePlaybacks';
  private readonly OFFLINE_BOARDS_KEY = 'offlineBoards';


  storeOfflineStrokes(boardId: string, strokes: any[]): void {
    try {
      const offlineData = this.getOfflineStrokes();
      const newEntry: OfflineStroke = {
        id: this.generateId(),
        boardId,
        strokes,
        timestamp: new Date().toISOString(),
        synced: false,
      };
      
      offlineData.push(newEntry);
      localStorage.setItem(this.OFFLINE_STROKES_KEY, JSON.stringify(offlineData));
    } catch (error) {
      console.error('❌ Failed to store offline strokes:', error);
    }
  }


  storeOfflinePlayback(boardId: string, deviceInfo: string, durationWatched?: number, status: 'started' | 'paused' | 'completed' = 'started'): void {
    try {
      const offlineData = this.getOfflinePlaybacks();
      const newEntry: OfflinePlayback = {
        id: this.generateId(),
        boardId,
        deviceInfo,
        durationWatched,
        status,
        timestamp: new Date().toISOString(),
        synced: false,
      };
      
      offlineData.push(newEntry);
      localStorage.setItem(this.OFFLINE_PLAYBACKS_KEY, JSON.stringify(offlineData));
    } catch (error) {
      console.error('❌ Failed to store offline playback:', error);
    }
  }


  storeOfflineBoard(title: string, strokes: any[], teacherName?: string): string {
    try {
      const offlineBoards = this.getOfflineBoards();
      const boardId = this.generateId();
      const newBoard = {
        id: boardId,
        title,
        strokes,
        teacherName,
        createdAt: new Date().toISOString(),
        synced: false,
      };
      
      offlineBoards.push(newBoard);
      localStorage.setItem(this.OFFLINE_BOARDS_KEY, JSON.stringify(offlineBoards));      
      return boardId;
    } catch (error) {
      console.error('❌ Failed to store offline board:', error);
      throw error;
    }
  }

  async syncAllData(): Promise<{ boards: number; strokes: number; playbacks: number; errors: string[] }> {
    const results = { boards: 0, strokes: 0, playbacks: 0, errors: [] as string[] };
  
    if (!navigator.onLine) {
      throw new Error('No internet connection available');
    }
  
    try {
      const boardResults = await this.syncOfflineBoards();
      results.boards = boardResults.synced;
      (results.errors as any).push(...boardResults.errors);
  
      const strokeResults = await this.syncOfflineStrokes();
      results.strokes = strokeResults.synced;
      (results.errors as any).push(...strokeResults.errors);
  
      const playbackResults = await this.syncOfflinePlaybacks();
      results.playbacks = playbackResults.synced;
      (results.errors as any).push(...playbackResults.errors);
  
      return results;
    } catch (error: any) {
      (results.errors as any).push(error.message);
      return results;
    }
  }
  
  private async syncOfflineBoards(): Promise<{ synced: number; errors: string[] }> {
    const offlineBoards = this.getOfflineBoards();
    const unsyncedBoards = offlineBoards.filter((board: any) => !board.synced);
    const results = { synced: 0, errors: [] as string[] };
  
    for (const board of unsyncedBoards) {
      try {
        await boardService.createBoard({
          title: board.title,
          teacherName: board.teacherName,
        });
  
        board.synced = true;
        results.synced++;
      } catch (error: any) {
        (results.errors as any).push(`Board ${board.title}: ${error.message}`);
      }
    }
  
    localStorage.setItem(this.OFFLINE_BOARDS_KEY, JSON.stringify(offlineBoards));
    return results;
  }
  
  private async syncOfflineStrokes(): Promise<{ synced: number; errors: string[] }> {
    const offlineStrokes = this.getOfflineStrokes();
    const unsyncedStrokes = offlineStrokes.filter((stroke: any) => !stroke.synced);
    const results = { synced: 0, errors: [] as string[] };
  
    for (const strokeData of unsyncedStrokes) {
      try {
        const syncData: SyncOfflineDataDto = {
          clientTempId: strokeData.id,
          strokes: strokeData.strokes,
        };
  
        await boardService.syncOfflineData(syncData);
        strokeData.synced = true;
        results.synced++;
      } catch (error: any) {
        (results.errors as any).push(`Strokes ${strokeData.id}: ${error.message}`);
      }
    }
  
    localStorage.setItem(this.OFFLINE_STROKES_KEY, JSON.stringify(offlineStrokes));
    return results;
  }
  
  private async syncOfflinePlaybacks(): Promise<{ synced: number; errors: string[] }> {
    const offlinePlaybacks = this.getOfflinePlaybacks();
    const unsyncedPlaybacks = offlinePlaybacks.filter((playback: any) => !playback.synced);
    const results = { synced: 0, errors: [] as string[] };
  
    if (unsyncedPlaybacks.length === 0) {
      return results;
    }
  
    try {
      const syncData: SyncPlaybackDto = {
        playbacks: unsyncedPlaybacks.map((playback: any) => ({
          boardId: playback.boardId,
          deviceInfo: playback.deviceInfo,
          durationWatched: playback.durationWatched,
          status: playback.status,
          isOffline: true,
        }))
      };
  
      const syncResult = await playbackService.syncOfflinePlaybacks(syncData);
      results.synced = syncResult.synced;
      (results.errors as any) = syncResult.errors.map((e: any) => e.error);
  
      for (let i = 0; i < unsyncedPlaybacks.length; i++) {
        if (i < syncResult.synced) {
          unsyncedPlaybacks[i].synced = true;
        }
      }
    } catch (error: any) {
      (results.errors as any).push(`Playback sync: ${error.message}`);
    }
  
    localStorage.setItem(this.OFFLINE_PLAYBACKS_KEY, JSON.stringify(offlinePlaybacks));
    return results;
  }

  getOfflineStrokes(): OfflineStroke[] {
    try {
      const data = localStorage.getItem(this.OFFLINE_STROKES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  getOfflinePlaybacks(): OfflinePlayback[] {
    try {
      const data = localStorage.getItem(this.OFFLINE_PLAYBACKS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  getOfflineBoards(): any[] {
    try {
      const data = localStorage.getItem(this.OFFLINE_BOARDS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  clearAllOfflineData(): void {
    localStorage.removeItem(this.OFFLINE_STROKES_KEY);
    localStorage.removeItem(this.OFFLINE_PLAYBACKS_KEY);
    localStorage.removeItem(this.OFFLINE_BOARDS_KEY);
    console.log('🗑️ Cleared all offline data');
  }


  getSyncStatus(): { hasOfflineData: boolean; counts: { strokes: number; playbacks: number; boards: number } } {
    const offlineStrokes = this.getOfflineStrokes().filter(s => !s.synced);
    const offlinePlaybacks = this.getOfflinePlaybacks().filter(p => !p.synced);
    const offlineBoards = this.getOfflineBoards().filter(b => !b.synced);

    return {
      hasOfflineData: offlineStrokes.length > 0 || offlinePlaybacks.length > 0 || offlineBoards.length > 0,
      counts: {
        strokes: offlineStrokes.length,
        playbacks: offlinePlaybacks.length,
        boards: offlineBoards.length,
      }
    };
  }

  enableAutoSync(): void {
    window.addEventListener('online', async () => {
      console.log('🌐 Connection restored, starting auto-sync...');
      try {
        await this.syncAllData();
      } catch (error) {
        console.error('❌ Auto-sync failed:', error);
      }
    });
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const syncService = new SyncService();