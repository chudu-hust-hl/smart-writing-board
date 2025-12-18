import Dexie from "dexie";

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

export interface Stroke {
  id?: number;
  data: string; // JSON của nét viết (legacy - can be deprecated)
  createdAt: Date;
}

export interface LocalBoard {
  id?: number;
  clientTempId: string;
  title: string;
  teacherName?: string;
  strokes: StrokeData[]; // Changed from any[] to StrokeData[]
  status: 'local' | 'uploaded' | 'downloaded';
  serverBoardId?: string;
  shortCode?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class StrokeDatabase extends Dexie {
  strokes: Dexie.Table<Stroke, number>;
  boards: Dexie.Table<LocalBoard, number>;
  
  constructor() {
    super("SmartBoardDB");
    this.version(1).stores({
      strokes: "++id, createdAt",
    });
    this.version(2).stores({
      strokes: "++id, createdAt",
      boards: "++id, clientTempId, serverBoardId, shortCode, status, createdAt",
    });
    this.strokes = this.table("strokes");
    this.boards = this.table("boards");
  }

  // Get my videos (local and uploaded)
  async getMyVideos(): Promise<LocalBoard[]> {
    return this.boards
      .where('status')
      .anyOf(['local', 'uploaded'])
      .reverse()
      .sortBy('createdAt');
  }

  // Get downloaded videos
  async getDownloadedVideos(): Promise<LocalBoard[]> {
    return this.boards
      .where('status')
      .equals('downloaded')
      .reverse()
      .sortBy('createdAt');
  }

  // Get all videos
  async getAllVideos(): Promise<LocalBoard[]> {
    return this.boards
      .orderBy('createdAt')
      .reverse()
      .toArray();
  }
}

export const db = new StrokeDatabase();