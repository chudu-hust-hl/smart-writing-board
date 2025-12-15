export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  TIMEOUT: 10000,
};

export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

export const ENDPOINTS = {
  BOARDS: '/boards',
  BOARD_BY_ID: (id: string) => `/boards/${id}`,
  BOARD_STROKES: (id: string) => `/boards/${id}/strokes`,
  BOARD_VIDEO: (id: string) => `/boards/${id}/video`,
  BOARD_SYNC: '/boards/sync',
  
  SHARE: '/share',
  SHARE_BY_CODE: (code: string) => `/share/${code}`,
  SHARE_LINKS: '/share-links',
  SHARE_LINK_BY_ID: (id: string) => `/share-links/${id}`,
  SHARE_LINK_VIEW: (code: string) => `/share-links/view/${code}`,
  SHARE_LINK_ARCHIVE: (id: string) => `/share-links/${id}/archive`,
  SHARE_STATS: '/share-links/stats',
  
  PLAYBACK: '/playback',
  PLAYBACK_SYNC: '/playback/sync',
  PLAYBACK_STATS: '/playback/stats',
  
  UPLOAD_VIDEO: '/upload/video',
  UPLOAD_STATUS: '/upload/video',
};