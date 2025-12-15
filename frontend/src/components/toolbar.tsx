import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/Toolbar.module.css";

interface ToolbarProps {
  onClear?: () => void;
  onUndo?: () => void;
  onSave?: () => void;
  onStart?: () => void;
  isRecording?: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ onClear, onUndo, onSave, onStart, isRecording }) => {
  const navigate = useNavigate();

  return (
    <div className={styles.toolbar}>
      <button
        onClick={onStart}
        className={`${styles.toolbarButton} ${isRecording ? styles.danger : styles.primary}`}
        title={isRecording ? "Đang ghi bài viết" : "Bắt đầu ghi bài viết"}
        disabled={isRecording}
      >
        <span className={styles.buttonIcon}>{isRecording ? "⏺️" : "▶️"}</span>
        <span className={styles.buttonText}>{isRecording ? "Đang ghi" : "Bắt đầu"}</span>
      </button>

      <button
        onClick={onClear}
        className={`${styles.toolbarButton} ${styles.danger}`}
        title="Xóa toàn bộ nội dung trên bảng"
      >
        <span className={styles.buttonIcon}>🧹</span>
        <span className={styles.buttonText}>Xóa bảng</span>
      </button>

      <button
        onClick={onUndo}
        className={`${styles.toolbarButton} ${styles.warning}`}
        title="Hoàn tác nét vẽ cuối cùng"
      >
        <span className={styles.buttonIcon}>↩️</span>
        <span className={styles.buttonText}>Hoàn tác</span>
      </button>

      <button
        onClick={onSave}
        className={styles.toolbarButton}
        title="Lưu bài viết vào thiết bị"
        disabled={!isRecording}
      >
        <span className={styles.buttonIcon}>💾</span>
        <span className={styles.buttonText}>Lưu bài</span>
      </button>

      <button
        onClick={() => navigate("/playback")}
        className={`${styles.toolbarButton} ${styles.primary}`}
        title="Xem lại các bài viết đã lưu"
      >
        <span className={styles.buttonIcon}>🎬</span>
        <span className={styles.buttonText}>Xem lại</span>
      </button>

      <button
        onClick={() => navigate("/")}
        className={styles.toolbarButton}
        title="Về trang chủ"
      >
        <span className={styles.buttonIcon}>🏠</span>
        <span className={styles.buttonText}>Trang chủ</span>
      </button>
    </div>
  );
};

export default Toolbar;
