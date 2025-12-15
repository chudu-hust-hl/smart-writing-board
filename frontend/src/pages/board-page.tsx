import CanvasBoard from "../components/canvas-board";
import Toolbar from "../components/toolbar";
import ShareSuccessDialog from "../components/share-success-dialog";
import { useRef, useState, useCallback } from "react";
import { db, type LocalBoard } from "../services/db/indexedDb";
import { boardService, shareService } from "../services/api";
import type { StrokeData } from "../services/api/types";
import styles from "../styles/BoardPage.module.css";

export default function BoardPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<any[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentBoardId, setCurrentBoardId] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [boardTitle, setBoardTitle] = useState<string>("");

  const generateClientTempId = () => {
    return `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleStart = useCallback(async () => {
    setIsRecording(true);
    setShareCode(null);
  }, []);

  // Helper function to redraw all strokes on canvas
  const redrawStrokes = useCallback((ctx: CanvasRenderingContext2D, strokesData: any[]) => {
    strokesData.forEach(stroke => {
      if (stroke.points.length === 0) return;
      
      ctx.beginPath();
      ctx.strokeStyle = stroke.color || "#2c3e50";
      ctx.lineWidth = stroke.width || 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      stroke.points.forEach((point: { x: number; y: number }) => {
        ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    });
  }, []);

  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      setStrokes([]);
    }
  }, []);

  const handleUndo = useCallback(() => {
    if (strokes.length === 0) {
      alert("Không có nét nào để hoàn tác.");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const newStrokes = strokes.slice(0, -1);
    setStrokes(newStrokes);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    redrawStrokes(ctx, newStrokes);
  }, [strokes, redrawStrokes]);

  const handleSaveLocally = useCallback(async () => {
    if (strokes.length === 0) {
      alert("Chưa có nội dung để lưu!");
      return;
    }

    try {
      const localBoard: LocalBoard = {
        clientTempId: generateClientTempId(),
        title: `Board ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
        teacherName: "Teacher",
        strokes: strokes,
        status: 'local',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const id = await db.boards.add(localBoard);
      setCurrentBoardId(id);
      alert("✅ Đã lưu board cục bộ thành công!");
      setIsRecording(false);
    } catch (error) {
      console.error("Failed to save locally:", error);
      alert("❌ Có lỗi khi lưu cục bộ.");
    }
  }, [strokes]);

  const handleUploadAndShare = useCallback(async () => {
    if (strokes.length === 0) {
      alert("Chưa có nội dung để upload!");
      return;
    }

    try {
      // First save locally if not already saved
      let localId = currentBoardId;
      let localBoard: LocalBoard | undefined;

      if (!localId) {
        const tempBoard: LocalBoard = {
          clientTempId: generateClientTempId(),
          title: `Board ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
          teacherName: "Teacher",
          strokes: strokes,
          status: 'local',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        localId = await db.boards.add(tempBoard);
        setCurrentBoardId(localId);
        localBoard = tempBoard;
      } else {
        localBoard = await db.boards.get(localId);
      }

      if (!localBoard) {
        alert("❌ Không tìm thấy board cục bộ.");
        return;
      }

      // Sync board to server
      const strokesData: StrokeData[] = strokes.map(stroke => ({
        points: stroke.points.map((p: any) => ({
          x: p.x,
          y: p.y,
          timestamp: p.timestamp || Date.now()
        })),
        color: stroke.color || "#2c3e50",
        thickness: stroke.width || 3
      }));

      const syncedBoard = await boardService.syncOfflineData({
        clientTempId: localBoard.clientTempId,
        strokes: strokesData
      });

      // Create share link
      const shareLink = await shareService.createShareLink({
        boardId: syncedBoard._id,
        title: localBoard.title,
        teacherName: localBoard.teacherName
      });

      // Update local board with server data
      await db.boards.update(localId, {
        serverBoardId: syncedBoard._id,
        shortCode: shareLink.shortCode,
        status: 'uploaded',
        updatedAt: new Date()
      });

      setShareCode(shareLink.shortCode);
      setBoardTitle(localBoard.title);
      setShowShareDialog(true);
      setIsRecording(false);

    } catch (error) {
      console.error("Failed to upload and share:", error);
      alert("❌ Có lỗi khi upload. Vui lòng thử lại.");
    }
  }, [strokes, currentBoardId]);

  const handleCopyShareCode = useCallback(async () => {
    if (!shareCode) return;
    
    const success = await shareService.copyShareUrl(shareCode);
    if (success) {
      alert("✅ Đã copy link chia sẻ!");
    } else {
      alert("❌ Không thể copy link.");
    }
  }, [shareCode]);

  const handleStrokeComplete = useCallback((strokeData: any) => {
    setStrokes(prev => [...prev, strokeData]);
  }, []);

  const handleDrawingStateChange = useCallback((drawing: boolean) => {
    setIsDrawing(drawing);
  }, []);

  return (
    <div className={styles.boardContainer}>
      <Toolbar 
        onClear={handleClear} 
        onUndo={handleUndo} 
        onSave={handleSaveLocally}
        onStart={handleStart}
        isRecording={isRecording}
      />
      
      <div className={styles.canvasWrapper}>
        <div className={styles.canvasContainer}>
          <CanvasBoard 
            ref={canvasRef}
            onStrokeComplete={handleStrokeComplete}
            onDrawingStateChange={handleDrawingStateChange}
          />
        </div>
      </div>

      {/* Action buttons for upload and share */}
      {isRecording && strokes.length > 0 && (
        <div style={{ 
          position: 'fixed', 
          bottom: '100px', 
          right: '24px', 
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <button
            onClick={handleUploadAndShare}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(40, 167, 69, 0.3)',
            }}
          >
            📤 Upload & Lấy mã chia sẻ
          </button>

          {shareCode && (
            <div style={{
              padding: '16px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 4px 16px rgba(0, 123, 255, 0.2)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                Mã chia sẻ:
              </div>
              <div style={{ 
                fontSize: '24px', 
                fontWeight: 'bold', 
                color: '#007bff',
                marginBottom: '8px',
                fontFamily: 'monospace'
              }}>
                {shareCode}
              </div>
              <button
                onClick={handleCopyShareCode}
                style={{
                  padding: '8px 16px',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                📋 Copy link
              </button>
            </div>
          )}
        </div>
      )}
      
      <div className={`${styles.statusIndicator} ${!isDrawing ? styles.hidden : ''}`}>
        <span className={styles.statusIcon}>✏️</span>
        Đang viết...
      </div>

      {showShareDialog && (
        <ShareSuccessDialog 
          isOpen={showShareDialog}
          onClose={() => setShowShareDialog(false)}
          shortCode={shareCode || ''}
          title={boardTitle}
        />
      )}
    </div>
  );
}