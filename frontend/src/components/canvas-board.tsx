import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";
import styles from "../styles/CanvasBoard.module.css";

interface CanvasBoardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onStrokeComplete?: (strokeData: any) => void;
  onDrawingStateChange?: (isDrawing: boolean) => void;
}

const CanvasBoard = forwardRef<HTMLCanvasElement, CanvasBoardProps>(
  ({ onStrokeComplete, onDrawingStateChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [drawing, setDrawing] = useState(false);
    const [currentStroke, setCurrentStroke] = useState<{x: number, y: number}[]>([]);

    // Expose canvas ref to parent
    useImperativeHandle(ref, () => canvasRef.current!, []);

    useEffect(() => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      
      // Set canvas size to fill container
      const resizeCanvas = () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        
        // Reapply context settings after resize
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#2c3e50";
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      // Initial canvas setup
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#2c3e50";

      return () => window.removeEventListener('resize', resizeCanvas);
    }, []);

    useEffect(() => {
      onDrawingStateChange?.(drawing);
    }, [drawing, onDrawingStateChange]);

    const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      
      if ('touches' in e) {
        // Touch event
        const touch = e.touches[0] || e.changedTouches[0];
        return {
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top
        };
      } else {
        // Mouse event
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      }
    };

    const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const coords = getCoordinates(e);
      const ctx = canvasRef.current!.getContext("2d")!;
      
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      setDrawing(true);
      setCurrentStroke([coords]);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
      if (!drawing) return;
      e.preventDefault();
      
      const coords = getCoordinates(e);
      const ctx = canvasRef.current!.getContext("2d")!;
      
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      
      setCurrentStroke(prev => [...prev, coords]);
    };

    const stopDraw = (e?: React.MouseEvent | React.TouchEvent) => {
      if (!drawing) return;
      
      e?.preventDefault();
      setDrawing(false);
      
      // Send completed stroke data to parent
      if (currentStroke.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const strokeData: any = {
          points: currentStroke,
          timestamp: Date.now(),
          color: "#2c3e50",
          width: 3
        };
        onStrokeComplete?.(strokeData);
      }
      
      setCurrentStroke([]);
    };

    const canvasClasses = [
      styles.canvas,
      drawing ? styles.drawing : '',
    ].filter(Boolean).join(' ');

    return (
      <div className={styles.canvasContainer}>
        <canvas
          ref={canvasRef}
          className={canvasClasses}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>
    );
  }
);

CanvasBoard.displayName = "CanvasBoard";

export default CanvasBoard;