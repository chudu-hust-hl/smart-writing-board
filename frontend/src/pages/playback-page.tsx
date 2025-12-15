import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { db, type LocalBoard } from "../services/db/indexedDb";
import VideoItem from "../components/video-item";
import styles from "../styles/HomePage.module.css";

export default function PlaybackPage() {
  const [myVideos, setMyVideos] = useState<LocalBoard[]>([]);
  const [downloadedVideos, setDownloadedVideos] = useState<LocalBoard[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const myVids = await db.getMyVideos();
      const downloadedVids = await db.getDownloadedVideos();
      
      setMyVideos(myVids);
      setDownloadedVideos(downloadedVids);
    } catch (error) {
      console.error('Failed to load videos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteVideo = async (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa video này?")) {
      try {
        await db.boards.delete(id);
        
        const myVids = await db.getMyVideos();
        const downloadedVids = await db.getDownloadedVideos();
        setMyVideos(myVids);
        setDownloadedVideos(downloadedVids);
      } catch (error) {
        console.error("Failed to delete video:", error);
        alert("Không thể xóa video. Vui lòng thử lại.");
      }
    }
  };

  if (loading) {
    return (
      <div className={styles.homeContainer}>
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <h2>⏳ Đang tải...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.homeContainer}>
      <div className={styles.hero}>
        <h1 className={styles.title}>
          <span>🎬</span> Thư viện video
        </h1>
        <p className={styles.subtitle}>
          Xem lại các video đã tạo và tải về
        </p>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Link to="/" className={styles.actionButton}>
          <span className={styles.buttonIcon}>🏠</span>
          <span className={styles.buttonText}>Về trang chủ</span>
        </Link>
      </div>

      {/* My Videos Section */}
      <div className={styles.savedSection}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>💾</span>
          Video của tôi ({myVideos.length})
        </h2>

        {myVideos.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📹</div>
            <div className={styles.emptyText}>Chưa có video nào</div>
            <div className={styles.emptySubtext}>
              Hãy bắt đầu viết để tạo video đầu tiên!
            </div>
          </div>
        ) : (
          <div className={styles.savedList}>
            {myVideos.map((video) => (
              <VideoItem
                key={video.id}
                video={video}
                onDelete={handleDeleteVideo}
                onUploadSuccess={loadData}
                showUploadButton={true}
              />
            ))}
          </div>
        )}
      </div>

      {/* Downloaded Videos Section */}
      <div className={styles.savedSection}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>⬇️</span>
          Video đã tải về ({downloadedVideos.length})
        </h2>

        {downloadedVideos.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📥</div>
            <div className={styles.emptyText}>Chưa có video tải về nào</div>
            <div className={styles.emptySubtext}>
              Nhập mã chia sẻ ở trang chủ để tải video!
            </div>
          </div>
        ) : (
          <div className={styles.savedList}>
            {downloadedVideos.map((video) => (
              <VideoItem
                key={video.id}
                video={video}
                onDelete={handleDeleteVideo}
                onUploadSuccess={loadData}
                showUploadButton={false}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
