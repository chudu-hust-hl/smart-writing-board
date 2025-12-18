import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { db, type LocalBoard } from "../services/db/indexedDb";
import { shareService } from "../services/api";
import VideoItem from "../components/video-item";
import styles from "../styles/HomePage.module.css";

export default function HomePage() {
  const [recentVideos, setRecentVideos] = useState<LocalBoard[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareCodeInput, setShareCodeInput] = useState("");
  const [showShareInput, setShowShareInput] = useState(false);

  const loadVideos = async () => {
    try {
      const videos = await db.getAllVideos();
      setRecentVideos(videos.slice(0, 6));
    } catch (error) {
      console.error("Failed to load videos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const handleDeleteVideo = async (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa video này?")) {
      try {
        await db.boards.delete(id);
        setRecentVideos(prev => prev.filter(video => video.id !== id));
      } catch (error) {
        console.error("Failed to delete video:", error);
        alert("Không thể xóa video. Vui lòng thử lại.");
      }
    }
  };

  const handleEnterShareCode = async () => {
    if (!shareCodeInput.trim()) {
      alert("Vui lòng nhập mã chia sẻ!");
      return;
    }

    try {
      const shareData = await shareService.getShareByCode(shareCodeInput.trim());
      
      // Check if already downloaded
      const existing = await db.boards
        .where('shortCode')
        .equals(shareCodeInput.trim())
        .first();

      if (existing) {
        alert("Video này đã được tải về trước đó!");
        setShareCodeInput("");
        setShowShareInput(false);
        return;
      }

      console.log(shareData);

      const downloadedBoard: LocalBoard = {
        clientTempId: `downloaded-${Date.now()}`,
        title: shareData.title || "Downloaded Board",
        teacherName: shareData.teacherName,
        strokes: shareData.boardId.strokes,
        status: 'downloaded',
        serverBoardId: shareData.boardId as any,
        shortCode: shareData.shortCode,
        videoUrl: shareData.videoUrl,
        thumbnailUrl: shareData.thumbnailUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.boards.add(downloadedBoard);

      const videos = await db.getAllVideos();
      setRecentVideos(videos.slice(0, 6));

      alert(`✅ Đã tải video "${downloadedBoard.title}" thành công!`);
      setShareCodeInput("");
      setShowShareInput(false);
    } catch (error) {
      console.error("Failed to download board:", error);
      alert("❌ Mã chia sẻ không hợp lệ hoặc đã hết hạn.");
    }
  };

  return (
    <div className={styles.homeContainer}>
      <div className={styles.hero}>
        <h1 className={styles.title}>
          <span>🧠</span> Bảng Viết Thông Minh
        </h1>
        <p className={styles.subtitle}>
          Hỗ trợ giảng dạy tiền Tiểu học – Viết, lưu và phát lại nét chữ
        </p>
      </div>

      <div className={styles.actionButtons}>
        <Link to="/board" className={`${styles.actionButton} ${styles.primary}`}>
          <span className={styles.buttonIcon}>✏️</span>
          <span className={styles.buttonText}>Bắt đầu viết</span>
        </Link>
        <Link to="/playback" className={styles.actionButton}>
          <span className={styles.buttonIcon}>🎬</span>
          <span className={styles.buttonText}>Xem video của tôi</span>
        </Link>
        <button 
          onClick={() => setShowShareInput(!showShareInput)}
          className={styles.actionButton}
        >
          <span className={styles.buttonIcon}>🔢</span>
          <span className={styles.buttonText}>Nhập mã chia sẻ</span>
        </button>
      </div>

      {showShareInput && (
        <div className={styles.savedSection} style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
          <h3 style={{ textAlign: 'center', marginBottom: '1rem', color: '#2c3e50' }}>
            Nhập mã chia sẻ để tải video
          </h3>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="text"
              value={shareCodeInput}
              onChange={(e) => setShareCodeInput(e.target.value.toUpperCase())}
              placeholder="Nhập mã (VD: ABC123)"
              style={{
                flex: 1,
                padding: '12px',
                fontSize: '16px',
                border: '2px solid #e1f0ff',
                borderRadius: '8px',
                textAlign: 'center',
                fontFamily: 'monospace',
                textTransform: 'uppercase'
              }}
              maxLength={6}
            />
            <button
              onClick={handleEnterShareCode}
              className={`${styles.actionButton} ${styles.primary}`}
              style={{ margin: 0 }}
            >
              <span className={styles.buttonIcon}>⬇️</span>
              <span className={styles.buttonText}>Tải về</span>
            </button>
          </div>
        </div>
      )}

      <div className={styles.savedSection}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>🎬</span>
          Video gần đây
        </h2>

        {loading ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>⏳</div>
            <div className={styles.emptyText}>Đang tải...</div>
          </div>
        ) : recentVideos.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📹</div>
            <div className={styles.emptyText}>Chưa có video nào</div>
            <div className={styles.emptySubtext}>
              Hãy bắt đầu viết hoặc nhập mã chia sẻ để tải video!
            </div>
          </div>
        ) : (
          <>
            <div className={styles.savedList}>
              {recentVideos.map((video) => (
                <VideoItem
                  key={video.id}
                  video={video}
                  onDelete={handleDeleteVideo}
                  onUploadSuccess={loadVideos}
                  showUploadButton={video.status === 'local'}
                />
              ))}
            </div>

            {recentVideos.length >= 6 && (
              <div style={{ textAlign: 'center', marginTop: '32px' }}>
                <Link to="/playback" className={styles.actionButton}>
                  <span className={styles.buttonIcon}>📋</span>
                  <span className={styles.buttonText}>Xem tất cả video</span>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
