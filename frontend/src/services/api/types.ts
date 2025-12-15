export interface Point {
  x: number;
  y: number;
  timestamp: number;
}

export interface StrokeData {
  points: Point[];
  color: string;
  thickness: number;
}

export interface Board {
  _id: string;
  title: string;
  strokes: StrokeData[];
  teacherName?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  status: 'draft' | 'recorded' | 'uploaded';
  shortCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBoardDto {
  title: string;
  description?: string;
  teacherName?: string;
  strokes?: StrokeData[];
}

export interface UpdateBoardDto {
  title?: string;
  description?: string;
  videoUrl?: string;
}

export interface AddStrokesDto {
  strokes: StrokeData[];
}

export interface UpdateVideoDto {
  videoUrl: string;
}

export interface SyncOfflineDataDto {
  clientTempId: string;
  strokes: StrokeData[];
}

export interface ShareLink {
  _id: string;
  boardId: string;
  shortCode: string;
  title: string;
  description?: string;
  teacherName?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  totalViews: number;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShareLinkDto {
  boardId: string;
  title?: string;
  description?: string;
  teacherName?: string;
}

export interface UpdateShareLinkDto {
  title?: string;
  description?: string;
  teacherName?: string;
}

export interface Playback {
  _id: string;
  boardId: string;
  shareLinkId?: string;
  deviceInfo?: string;
  isOffline?: boolean;
  durationWatched?: number;
  status: 'started' | 'paused' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlaybackDto {
  boardId: string;
  shareLinkId?: string;
  deviceInfo?: string;
  durationWatched?: number;
  isOffline?: boolean;
  status?: 'started' | 'paused' | 'completed';
}

export interface OfflinePlaybackDto {
  boardId: string;
  status?: 'started' | 'paused' | 'completed';
  durationWatched?: number;
  deviceInfo?: string;
  isOffline?: boolean;
}

export interface SyncPlaybackDto {
  playbacks: OfflinePlaybackDto[];
}

export interface UploadResponse {
  url: string;
  fileId: string;
}

export interface UploadStatusResponse {
  status: 'completed' | 'not_found';
  url?: string;
}

export interface ShareStats {
  totalLinks: number;
  activeLinks: number;
  totalViews: number;
}

export interface PlaybackStats {
  total: number;
  offline: number;
  completed: number;
  onlinePercentage: string;
}

export interface SyncResult {
  synced: number;
  errors: Array<{
    boardId: string;
    error: string;
  }>;
}