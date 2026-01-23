import { Link } from "react-router-dom";
import { useState } from "react";
import { type LocalBoard, db } from "../services/db/indexedDb";
import { boardService, shareService } from "../services/api";
import ShareSuccessDialog from "./share-success-dialog";
import styles from "../styles/HomePage.module.css";
import Toast from "../components/toast";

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
  const [toast, setToast] = useState<{ message: string; type?: "success"|"error"|"info" } | null>(null);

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

  const handleUpload = async () => {
    if (!video.id) return;

    setIsUploading(true);
    try {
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
      console.error('Upload failed:', error);
      console.log("Video err", video)
      alert('❌ Upload thất bại. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setToast({ message: `Đã sao chép mã: ${code}`, type: 'success' });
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
              className={styles.itemThumbnail}
            />
          ) : (
            <span className={styles.itemPreviewIcon}>
              {getVideoIcon(video.status)}
            </span>
          )}
        </div>

        <div className={styles.itemTitle}>
          {video.title}
        </div>

        <div className={styles.itemMeta}>
          {video.teacherName || 'Teacher'}
        </div>

        <div className={styles.itemMetaRow}>
          {displayShortCode && (
            <span 
              className={styles.shortCodeChip}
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
            >
              {isUploading ? 'Đang upload...' : 'Upload'}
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

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
            duration={2500}
          />
        )}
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
