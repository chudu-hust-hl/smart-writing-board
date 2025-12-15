import { Link } from "react-router-dom";
import styles from "../styles/HomePage.module.css";

export default function NotFound() {
  return (
    <div className={styles.homeContainer}>
      <div style={{ textAlign: 'center', marginTop: '5rem' }}>
        <h1 style={{ fontSize: '6rem', margin: 0 }}>404</h1>
        <h2 style={{ color: '#2c3e50', marginBottom: '1rem' }}>
          Không tìm thấy trang
        </h2>
        <p style={{ color: '#666', fontSize: '1.2rem', marginBottom: '2rem' }}>
          Trang bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.
        </p>
        <Link to="/" className={`${styles.actionButton} ${styles.primary}`}>
          <span className={styles.buttonIcon}>🏠</span>
          <span className={styles.buttonText}>Về trang chủ</span>
        </Link>
      </div>
    </div>
  );
}