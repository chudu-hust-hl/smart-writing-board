import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { db, type LocalBoard } from "../services/db/indexedDb";
import styles from "../styles/PlayBack.module.css";

export default function PlaybackDetailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [currentVideo, setCurrentVideo] = useState<LocalBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStrokeIndex, setCurrentStrokeIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isPlayingRef = useRef(false); // Track playback state with ref
  
  const localId = searchParams.get('id');

  useEffect(() => {
    const loadVideo = async () => {
      if (!localId) {
        navigate('/playback');
        return;
      }

      try {
        const video = await db.boards.get(parseInt(localId));
        if (video) {
          setCurrentVideo(video);
        } else {
          alert('Không tìm thấy video!');
          navigate('/playback');
        }
      } catch (error) {
        console.error('Failed to load video:', error);
        navigate('/playback');
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [localId, navigate]);

  const playbackStrokes = currentVideo?.strokes || [];

  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: any) => {
    if (!stroke.points || stroke.points.length === 0) return;
    
    ctx.beginPath();
    ctx.strokeStyle = stroke.color || "#2c3e50";
    ctx.lineWidth = stroke.thickness || stroke.width || 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    stroke.points.forEach((point: any) => {
      ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
  };

  const drawStrokeProgressive = async (ctx: CanvasRenderingContext2D, stroke: any, showDirection: boolean = true) => {
    if (!stroke.points || stroke.points.length === 0) return;
    
    ctx.strokeStyle = stroke.color || "#2c3e50";
    ctx.lineWidth = stroke.thickness || stroke.width || 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    // Draw each point progressively
    for (let i = 0; i < stroke.points.length; i++) {
      if (!isPlayingRef.current) break;
      
      const point = stroke.points[i];
      
      if (i === 0) {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        
        // Draw starting point indicator
        if (showDirection) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const prevPoint = stroke.points[i - 1];
        
        // Draw line segment
        ctx.beginPath();
        ctx.moveTo(prevPoint.x, prevPoint.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
        
        // Draw end point indicator
        if (showDirection && i === stroke.points.length - 1) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      // Delay between points (adjust for speed)
      await new Promise(resolve => setTimeout(resolve, 50)); // 50ms per point
    }
  };

  const startPlayback = async () => {
    if (!canvasRef.current || playbackStrokes.length === 0) return;
    
    setIsPlaying(true);
    isPlayingRef.current = true;
    setCurrentStrokeIndex(0);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < playbackStrokes.length; i++) {
      if (!isPlayingRef.current) break;
      
      setCurrentStrokeIndex(i + 1);
      await drawStrokeProgressive(ctx, playbackStrokes[i], true); // Draw with direction indicators
      
      await new Promise(resolve => setTimeout(resolve, 300)); // Pause between strokes
    }
    
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurrentStrokeIndex(playbackStrokes.length);
  };

  const stopPlayback = () => {
    setIsPlaying(false);
    isPlayingRef.current = false; // Update ref to stop the loop
  };

  const resetCanvas = () => {
    if (!canvasRef.current) return;
    
    stopPlayback(); // Stop playback first
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    setCurrentStrokeIndex(0);
  };

  const showCompleteDrawing = () => {
    if (!canvasRef.current || playbackStrokes.length === 0) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    playbackStrokes.forEach((stroke: any) => {
      drawStroke(ctx, stroke);
    });
    
    setCurrentStrokeIndex(playbackStrokes.length);
  };

  useEffect(() => {
    if (canvasRef.current && currentVideo) {
      const canvas = canvasRef.current;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      showCompleteDrawing();
    }
  }, [currentVideo]);

  if (loading) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.centeredBlock}>
          <h2>⏳ Đang tải...</h2>
        </div>
      </div>
    );
  }

  if (!currentVideo) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.centeredBlock}>
          <h2>❌ Không tìm thấy video</h2>
          <div className={styles.centerLinkRow}>
            <Link to="/playback" className={styles.actionButton}>
              <span className={styles.buttonIcon}>◀️</span>
              <span className={styles.buttonText}>Quay lại danh sách</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const strokeCount = playbackStrokes.length;

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeaderCentered}>
        <h1 className={styles.pageTitle}>
          <span>🎬</span> Phát lại video
        </h1>
        <h3 className={styles.pageSubheading}>{currentVideo.title}</h3>
        <p className={styles.pageMeta}>
          {strokeCount} nét vẽ • {currentVideo.teacherName || 'Teacher'}
          {currentVideo.status === 'uploaded' && (
            <span className={`${styles.badge} ${styles.badgeUploaded}`}>Đã upload</span>
          )}
          {currentVideo.status === 'downloaded' && (
            <span className={`${styles.badge} ${styles.badgeDownloaded}`}>Đã tải về</span>
          )}
        </p>
      </div>

      <div className={styles.sectionCard}>
        <div className={styles.sectionControls}>
          <div className={styles.actionButtons}>
            <button 
              onClick={startPlayback}
              disabled={isPlaying || strokeCount === 0}
              className={`${styles.actionButton} ${styles.primary}`}
            >
              <span className={styles.buttonIcon}>▶️</span>
              <span className={styles.buttonText}>
                {isPlaying ? 'Đang phát...' : 'Phát lại'}
              </span>
            </button>
            
            <button 
              onClick={stopPlayback}
              disabled={!isPlaying}
              className={styles.actionButton}
            >
              <span className={styles.buttonIcon}>⏸️</span>
              <span className={styles.buttonText}>Tạm dừng</span>
            </button>
            
            <button 
              onClick={resetCanvas}
              className={styles.actionButton}
            >
              <span className={styles.buttonIcon}>🔄</span>
              <span className={styles.buttonText}>Đặt lại</span>
            </button>
            
            <button 
              onClick={showCompleteDrawing}
              className={styles.actionButton}
            >
              <span className={styles.buttonIcon}>🖼️</span>
              <span className={styles.buttonText}>Xem hoàn chỉnh</span>
            </button>
          </div>
          
          {strokeCount > 0 && (
            <p className={styles.infoText}>
              Nét {currentStrokeIndex} / {strokeCount}
            </p>
          )}
        </div>

        <div className={styles.canvasCard}>
          <canvas
            ref={canvasRef}
            className={styles.playbackCanvas}
          />
        </div>

        <div className={styles.centerLinkRow}>
          <Link to="/playback" className={styles.actionButton}>
            <span className={styles.buttonIcon}>◀️</span>
            <span className={styles.buttonText}>Quay lại danh sách</span>
          </Link>
          <Link to="/" className={styles.actionButton}>
            <span className={styles.buttonIcon}>🏠</span>
            <span className={styles.buttonText}>Trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}