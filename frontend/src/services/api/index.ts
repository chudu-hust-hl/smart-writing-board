import { boardService } from './boardService';
import { shareService } from './shareService';
import { playbackService } from './playbackService';
import { uploadService } from './uploadService';

export {
  boardService,
  shareService,
  playbackService,
  uploadService,
};

export type * from './types';

export { API_CONFIG, ENDPOINTS } from './config';

export const apiClient = {
  boards: boardService,
  share: shareService,
  playback: playbackService,
  upload: uploadService,
};

export default apiClient;