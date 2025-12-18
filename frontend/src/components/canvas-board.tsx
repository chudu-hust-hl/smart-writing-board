import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { StrokeData, Point } from "../services/db/indexedDb";

interface CanvasBoardProps {
  onStrokeComplete?: (stroke: StrokeData) => void;
  onDrawingStateChange?: (isDrawing: boolean) => void;
}

const CanvasBoard = forwardRef<HTMLCanvasElement, CanvasBoardProps>(
  ({ onStrokeComplete, onDrawingStateChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
    const [currentColor] = useState("#2c3e50");
    const [currentThickness] = useState(3);

    useImperativeHandle(ref, () => canvasRef.current!);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Set canvas size
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;

      // Fill with white background
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, []);

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
      const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

      const point: Point = {
        x,
        y,
        timestamp: Date.now(),
      };

      setCurrentStroke([point]);
      setIsDrawing(true);
      if (onDrawingStateChange) {
        onDrawingStateChange(true);
      }

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentThickness;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
      const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

      const point: Point = {
        x,
        y,
        timestamp: Date.now(),
      };

      setCurrentStroke((prev) => [...prev, point]);

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    };

    const stopDrawing = () => {
      if (!isDrawing) return;

      setIsDrawing(false);
      if (onDrawingStateChange) {
        onDrawingStateChange(false);
      }

      // Create the stroke data with proper structure
      if (currentStroke.length > 0 && onStrokeComplete) {
        const strokeData: StrokeData = {
          points: currentStroke,
          color: currentColor,
          thickness: currentThickness,
        };
        onStrokeComplete(strokeData);
      }

      setCurrentStroke([]);
    };

    return (
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        style={{
          width: "100%",
          height: "100%",
          cursor: "crosshair",
          touchAction: "none",
        }}
      />
    );
  }
);

CanvasBoard.displayName = "CanvasBoard";

export default CanvasBoard;