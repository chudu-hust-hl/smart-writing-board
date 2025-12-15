import axiosInstance from './axios';
import { ENDPOINTS } from './config';
import type { AddStrokesDto, Board, CreateBoardDto, SyncOfflineDataDto, UpdateBoardDto, UpdateVideoDto } from './types';


export class BoardService {
  async createBoard(data: CreateBoardDto): Promise<Board> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.BOARDS, data);
      return response.data;
    } catch (error) {
      console.error('Failed to create board:', error);
      throw error;
    }
  }

  async getAllBoards(): Promise<Board[]> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.BOARDS);
      return response.data;
    } catch (error) {
      console.error('Failed to get boards:', error);
      throw error;
    }
  }

  async getBoardById(id: string): Promise<Board> {
    try {
      const response = await axiosInstance.get(ENDPOINTS.BOARD_BY_ID(id));
      return response.data;
    } catch (error) {
      console.error('Failed to get board:', error);
      throw error;
    }
  }

  async updateBoard(id: string, data: UpdateBoardDto): Promise<Board> {
    try {
      const response = await axiosInstance.patch(ENDPOINTS.BOARD_BY_ID(id), data);
      return response.data;
    } catch (error) {
      console.error('Failed to update board:', error);
      throw error;
    }
  }

  async deleteBoard(id: string): Promise<void> {
    try {
      await axiosInstance.delete(ENDPOINTS.BOARD_BY_ID(id));
    } catch (error) {
      console.error('Failed to delete board:', error);
      throw error;
    }
  }

  async addStrokes(boardId: string, strokes: AddStrokesDto): Promise<Board> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.BOARD_STROKES(boardId), strokes);
      return response.data;
    } catch (error) {
      console.error('Failed to add strokes:', error);
      throw error;
    }
  }

  async updateVideo(boardId: string, videoData: UpdateVideoDto): Promise<Board> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.BOARD_VIDEO(boardId), videoData);
      return response.data;
    } catch (error) {
      console.error('Failed to update video:', error);
      throw error;
    }
  }

  async syncOfflineData(data: SyncOfflineDataDto): Promise<Board> {
    try {
      const response = await axiosInstance.post(ENDPOINTS.BOARD_SYNC, data);
      return response.data;
    } catch (error) {
      console.error('Failed to sync offline data:', error);
      throw error;
    }
  }
}

export const boardService = new BoardService();