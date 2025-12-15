import axiosInstance from './axios';
import { ENDPOINTS } from './config';
import type { CreateShareLinkDto, ShareLink, ShareStats, UpdateShareLinkDto } from './types';

export class ShareService {
  async createShareLink(data: CreateShareLinkDto): Promise<ShareLink> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.SHARE, data);
      return response.data;
    } catch (error) {
      console.error('Failed to create share link:', error);
      throw error;
    }
  }

  async getShareByCode(shortCode: string): Promise<ShareLink> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.SHARE_BY_CODE(shortCode));
      return response.data;
    } catch (error) {
      console.error('Failed to get share by code:', error);
      throw error;
    }
  }

  async getAllShareLinks(): Promise<ShareLink[]> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.SHARE_LINKS);
      return response.data;
    } catch (error) {
      console.error('Failed to get share links:', error);
      throw error;
    }
  }

  async getShareLinkById(id: string): Promise<ShareLink> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.SHARE_LINK_BY_ID(id));
      return response.data;
    } catch (error) {
      console.error('Failed to get share link:', error);
      throw error;
    }
  }

  async updateShareLink(id: string, data: UpdateShareLinkDto): Promise<ShareLink> {
    try {
      const response = await axiosInstance.patch(ENDPOINTS.SHARE_LINK_BY_ID(id), data);
      return response.data;
    } catch (error) {
      console.error('Failed to update share link:', error);
      throw error;
    }
  }

  async incrementViews(code: string): Promise<ShareLink> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.SHARE_LINK_VIEW(code));
      return response.data;
    } catch (error) {
      console.error('Failed to increment views:', error);
      throw error;
    }
  }

  async archiveShareLink(id: string): Promise<void> {
    try {
      await axiosInstance.patch(ENDPOINTS.SHARE_LINK_ARCHIVE(id));
    } catch (error) {
      console.error('Failed to archive share link:', error);
      throw error;
    }
  }

  async deleteShareLink(id: string): Promise<void> {
    try {
      await axiosInstance.delete(ENDPOINTS.SHARE_LINK_BY_ID(id));
    } catch (error) {
      console.error('Failed to delete share link:', error);
      throw error;
    }
  }

  async getShareStats(): Promise<ShareStats> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.SHARE_STATS);
      return response.data;
    } catch (error) {
      console.error('Failed to get share stats:', error);
      throw error;
    }
  }

  generateShareUrl(shortCode: string): string {
    const baseUrl = window.location.origin;
    return `${baseUrl}/share/${shortCode}`;
  }

  async copyShareUrl(shortCode: string): Promise<boolean> {
    try {
      const shareUrl = this.generateShareUrl(shortCode);
      await navigator.clipboard.writeText(shareUrl);
      return true;
    } catch (error: any) {
      console.error('Failed to copy share URL:', error.message);
      return false;
    }
  }

  async shareViaWebAPI(shareLink: ShareLink): Promise<boolean> {
    if (!navigator.share) {
      console.warn('Web Share API not supported');
      return false;
    }

    try {
      await navigator.share({
        title: shareLink.title,
        text: shareLink.description || 'Xem bài viết trên Bảng Viết Thông Minh',
        url: this.generateShareUrl(shareLink.shortCode),
      });
      return true;
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Failed to share via Web API:', error.message);
      }
      return false;
    }
  }

  generateQRCodeUrl(shortCode: string): string {
    const shareUrl = this.generateShareUrl(shortCode);
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`;
  }
}

export const shareService = new ShareService();