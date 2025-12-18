import { Link } from "react-router-dom";
import { useState } from "react";
import { type LocalBoard, db } from "../services/db/indexedDb";
import { boardService, shareService } from "../services/api";
import ShareSuccessDialog from "./share-success-dialog";
import styles from "../styles/HomePage.module.css";

interface VideoItemProps {
  video: LocalBoard;
  onDelete?: (id: number) => void;
  onUploadSuccess?: () => void;
  showUploadButton?: boolean;
}

export default function VideoItem({ 
  video, 
  onDelete, 
  onUploadSuccess,
  showUploadButton = false 
}: VideoItemProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [uploadedCode, setUploadedCode] = useState<string | null>(null);

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj);
  };

  const getVideoIcon = (status: string) => {
    switch (status) {
      case 'local': return '💾';
      case 'uploaded': return '☁️';
      case 'downloaded': return '⬇️';
      default: return '🎬';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'local':
        return <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: '#ffc107', color: 'white', borderRadius: '4px' }}>Cục bộ</span>;
      case 'uploaded':
        return <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: '#28a745', color: 'white', borderRadius: '4px' }}>Đã upload</span>;
      case 'downloaded':
        return <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: '#17a2b8', color: 'white', borderRadius: '4px' }}>Đã tải về</span>;
      default:
        return null;
    }
  };

  const handleUpload = async () => {
    if (!video.id) return;

    setIsUploading(true);
    try {
      console.log("Video", video)
      // Step 1: Create board on server with strokes
      const boardData = {
        title: video.title,
        teacherName: video.teacherName || 'Teacher',
        strokes: video.strokes,
      };

      const board = await boardService.createBoard(boardData);

      // Step 2: Create share link for the board
      const shareData = {
        boardId: board._id,
        title: video.title,
        teacherName: video.teacherName,
      };

      const shareLink = await shareService.createShareLink(shareData);

      // Step 3: Update local board with server data
      await db.boards.update(video.id, {
        status: 'uploaded',
        serverBoardId: board._id,
        shortCode: shareLink.shortCode,
        videoUrl: board.videoUrl,
        thumbnailUrl: shareLink.thumbnailUrl,
        updatedAt: new Date(),
      });

      setUploadedCode(shareLink.shortCode);
      setShowDialog(true);
      
      // Notify parent component to refresh
      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (error) {
      console.log("Video err", video)
      console.error('Upload failed:', error);
      alert('❌ Upload thất bại. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      alert(`✅ Đã sao chép mã: ${code}`);
    }).catch(() => {
      alert('❌ Không thể sao chép. Vui lòng thử lại.');
    });
  };

  const handleDelete = () => {
    if (video.id && onDelete) {
      onDelete(video.id);
    }
  };

  const displayShortCode = uploadedCode || video.shortCode;

  return (
    <>
      <div className={styles.savedItem}>
        <div className={styles.itemDate}>
          {formatDate(video.createdAt)}
        </div>
        
        <div className={styles.itemPreview}>
          {video.thumbnailUrl ? (
            <img 
              src={video.thumbnailUrl} 
              alt={video.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
            />
          ) : (
            <span style={{ fontSize: '3rem' }}>
              {getVideoIcon(video.status)}
            </span>
          )}
        </div>

        <div style={{ marginBottom: '8px' }}>
          <strong>{video.title}</strong>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '8px' }}>
          {video.teacherName || 'Teacher'}
        </div>

        <div style={{ marginBottom: '8px' }}>
          {getStatusBadge(video.status)}
          {displayShortCode && (
            <span 
              style={{ 
                fontSize: '0.75rem', 
                marginLeft: '8px',
                padding: '2px 8px',
                background: '#007bff',
                color: 'white',
                borderRadius: '4px',
                fontFamily: 'monospace',
                cursor: 'pointer'
              }}
              onClick={() => handleCopyCode(displayShortCode)}
              title="Click để sao chép"
            >
              {displayShortCode}
            </span>
          )}
        </div>

        <div className={styles.itemActions}>
          <Link 
            to={`/playback/watch?id=${video.id}`}
            className={styles.itemButton}
          >
            Xem lại
          </Link>

          {showUploadButton && video.status === 'local' && (
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className={`${styles.itemButton} ${styles.primary}`}
              style={{ background: isUploading ? '#ccc' : undefined }}
            >
              {isUploading ? 'Đang upload...' : 'Upload'}
            </button>
          )}

          {video.status === 'uploaded' && video.shortCode && (
            <button
              onClick={() => handleCopyCode(video.shortCode!)}
              className={styles.itemButton}
            >
              📋 Copy mã
            </button>
          )}

          {onDelete && (
            <button
              onClick={handleDelete}
              className={`${styles.itemButton} ${styles.secondary}`}
            >
              Xóa
            </button>
          )}
        </div>
      </div>

      <ShareSuccessDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        shortCode={uploadedCode || ''}
        title={video.title}
      />
    </>
  );
}