import axiosInstance from './axios';
import { ENDPOINTS } from './config';
import type { UploadResponse, UploadStatusResponse } from './types';


export class UploadService {
  async uploadVideo(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> {
    try {
      this.validateVideoFile(file);

      const formData = new FormData();
      formData.append('file', file);

      const response = await axiosInstance.post(ENDPOINTS.UPLOAD_VIDEO, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(progress);
          }
        },
      });

      return response.data;
    } catch (error) {
      console.error('Failed to upload video:', error);
      throw error;
    }
  }

  async getUploadStatus(fileId: string): Promise<UploadStatusResponse> {
    try {
      const response = await axiosInstance.get(`${ENDPOINTS.UPLOAD_STATUS}?fileId=${fileId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get upload status:', error);
      throw error;
    }
  }

  private validateVideoFile(file: File): void {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/avi', 'video/mov'];
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Only MP4, WebM, AVI, and MOV files are allowed.');
    }

    if (file.size > maxSize) {
      throw new Error('File too large. Maximum size is 100MB.');
    }
  }

  async recordCanvasVideo(
    canvas: HTMLCanvasElement,
    duration: number = 10000,
    onProgress?: (progress: number) => void
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const stream = canvas.captureStream(30);
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      const chunks: BlobPart[] = [];
      let startTime = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        resolve(blob);
      };

      mediaRecorder.onerror = () => {
        reject(new Error('Recording failed'));
      };

      if (onProgress) {
        const interval = setInterval(() => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min((elapsed / duration) * 100, 100);
          onProgress(progress);

          if (elapsed >= duration) {
            clearInterval(interval);
          }
        }, 100);
      }

      mediaRecorder.start();

      setTimeout(() => {
        mediaRecorder.stop();
        stream.getTracks().forEach(track => track.stop());
      }, duration);
    });
  }

  async createVideoFromStrokes(
    canvas: HTMLCanvasElement,
    strokes: any[],
    speed: number = 1,
    onProgress?: (progress: number) => void
  ): Promise<Blob> {
    const ctx = canvas.getContext('2d')!;
    const stream = canvas.captureStream(30);
    const mediaRecorder = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];

    return new Promise((resolve, reject) => {
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        resolve(blob);
      };

      mediaRecorder.start();

      this.animateStrokes(ctx, strokes, speed, onProgress).then(() => {
        mediaRecorder.stop();
        stream.getTracks().forEach(track => track.stop());
      }).catch(reject);
    });
  }

  private async animateStrokes(
    ctx: CanvasRenderingContext2D,
    strokes: any[],
    speed: number,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const totalStrokes = strokes.length;
    
    for (let i = 0; i < strokes.length; i++) {
      const stroke = strokes[i];
      
      ctx.beginPath();
      ctx.strokeStyle = stroke.color || '#2c3e50';
      ctx.lineWidth = stroke.width || 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let j = 0; j < stroke.points.length; j++) {
        const point = stroke.points[j];
        
        if (j === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
          ctx.stroke();
        }

        await this.sleep(10 / speed);
      }

      if (onProgress) {
        const progress = ((i + 1) / totalStrokes) * 100;
        onProgress(progress);
      }

      await this.sleep(100 / speed);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getVideoInfo(file: File): Promise<{ duration: number; width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      
      video.onloadedmetadata = () => {
        resolve({
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight
        });
        URL.revokeObjectURL(video.src);
      };

      video.onerror = () => {
        reject(new Error('Failed to load video metadata'));
        URL.revokeObjectURL(video.src);
      };

      video.src = URL.createObjectURL(file);
    });
  }
}

export const uploadService = new UploadService();