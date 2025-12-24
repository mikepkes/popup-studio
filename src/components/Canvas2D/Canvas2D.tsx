import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useStore } from '../../store/useStore';
import { Point2D, CardElement, ShapeElement, FoldElement, ScoreElement, CutElement, JointElement } from '../../types';
import { v4 as uuidv4 } from 'uuid';

interface Canvas2DProps {
  className?: string;
}

export const Canvas2D: React.FC<Canvas2DProps> = ({ className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Point2D | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point2D | null>(null);

  const {
    design,
    currentTool,
    selection,
    canvasState,
    gridSettings,
    addElement,
    updateElement,
    setSelection,
    clearSelection,
    setCanvasState,
    pushHistory,
  } = useStore();

  // Snap point to grid if enabled
  const snapToGrid = useCallback(
    (point: Point2D): Point2D => {
      if (!gridSettings.snapToGrid) return point;
      const { size } = gridSettings;
      return {
        x: Math.round(point.x / size) * size,
        y: Math.round(point.y / size) * size,
      };
    },
    [gridSettings]
  );

  // Convert screen coordinates to canvas coordinates
  const screenToCanvas = useCallback(
    (screenX: number, screenY: number): Point2D => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      const x = (screenX - rect.left - canvasState.panOffset.x) / canvasState.zoom;
      const y = (screenY - rect.top - canvasState.panOffset.y) / canvasState.zoom;

      return { x, y };
    },
    [canvasState]
  );

  // Draw grid
  const drawGrid = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      if (!gridSettings.enabled) return;

      const { width, height } = design.canvasSize;
      const { size } = gridSettings;

      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 0.5;

      // Vertical lines
      for (let x = 0; x <= width; x += size) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Horizontal lines
      for (let y = 0; y <= height; y += size) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    },
    [design.canvasSize, gridSettings]
  );

  // Draw a shape element
  const drawShape = useCallback(
    (ctx: CanvasRenderingContext2D, shape: ShapeElement, isSelected: boolean) => {
      ctx.save();
      ctx.translate(shape.position.x, shape.position.y);
      ctx.rotate((shape.rotation * Math.PI) / 180);

      ctx.fillStyle = shape.fill;
      ctx.strokeStyle = isSelected ? '#2196F3' : shape.stroke;
      ctx.lineWidth = isSelected ? shape.strokeWidth + 2 : shape.strokeWidth;

      ctx.beginPath();
      if (shape.points.length > 0) {
        ctx.moveTo(shape.points[0].x, shape.points[0].y);
        for (let i = 1; i < shape.points.length; i++) {
          ctx.lineTo(shape.points[i].x, shape.points[i].y);
        }
        ctx.closePath();
      }

      if (shape.fill !== 'transparent') {
        ctx.fill();
      }
      ctx.stroke();

      ctx.restore();
    },
    []
  );

  // Draw a fold line
  const drawFold = useCallback(
    (ctx: CanvasRenderingContext2D, fold: FoldElement, isSelected: boolean) => {
      ctx.save();

      const isValley = fold.foldType === 'valley';
      ctx.strokeStyle = isSelected ? '#2196F3' : isValley ? '#FF5722' : '#4CAF50';
      ctx.lineWidth = isSelected ? 4 : 2;

      // Dashed line for folds
      ctx.setLineDash(isValley ? [10, 5] : [5, 5, 15, 5]);

      ctx.beginPath();
      ctx.moveTo(fold.startPoint.x, fold.startPoint.y);
      ctx.lineTo(fold.endPoint.x, fold.endPoint.y);
      ctx.stroke();

      // Draw fold direction indicator
      const midX = (fold.startPoint.x + fold.endPoint.x) / 2;
      const midY = (fold.startPoint.y + fold.endPoint.y) / 2;
      const angle = Math.atan2(
        fold.endPoint.y - fold.startPoint.y,
        fold.endPoint.x - fold.startPoint.x
      );

      ctx.setLineDash([]);
      ctx.beginPath();
      const arrowSize = 10;
      const perpAngle = angle + (isValley ? Math.PI / 2 : -Math.PI / 2);
      ctx.moveTo(midX, midY);
      ctx.lineTo(
        midX + Math.cos(perpAngle) * arrowSize,
        midY + Math.sin(perpAngle) * arrowSize
      );
      ctx.stroke();

      // Label
      ctx.fillStyle = ctx.strokeStyle;
      ctx.font = '10px Arial';
      ctx.fillText(
        `${fold.foldType} (${fold.angle}°)`,
        midX + 10,
        midY - 10
      );

      ctx.restore();
    },
    []
  );

  // Draw a score line
  const drawScore = useCallback(
    (ctx: CanvasRenderingContext2D, score: ScoreElement, isSelected: boolean) => {
      ctx.save();

      ctx.strokeStyle = isSelected ? '#2196F3' : '#9C27B0';
      ctx.lineWidth = isSelected ? 3 : 1;
      ctx.setLineDash([3, 3]);

      ctx.beginPath();
      ctx.moveTo(score.startPoint.x, score.startPoint.y);
      ctx.lineTo(score.endPoint.x, score.endPoint.y);
      ctx.stroke();

      ctx.restore();
    },
    []
  );

  // Draw a cut line
  const drawCut = useCallback(
    (ctx: CanvasRenderingContext2D, cut: CutElement, isSelected: boolean) => {
      ctx.save();

      ctx.strokeStyle = isSelected ? '#2196F3' : '#f44336';
      ctx.lineWidth = isSelected ? 3 : 2;

      ctx.beginPath();
      if (cut.points.length > 0) {
        ctx.moveTo(cut.points[0].x, cut.points[0].y);
        for (let i = 1; i < cut.points.length; i++) {
          ctx.lineTo(cut.points[i].x, cut.points[i].y);
        }
        if (cut.isClosed) {
          ctx.closePath();
        }
      }
      ctx.stroke();

      ctx.restore();
    },
    []
  );

  // Draw a joint
  const drawJoint = useCallback(
    (ctx: CanvasRenderingContext2D, joint: JointElement, isSelected: boolean) => {
      ctx.save();
      ctx.translate(joint.position.x, joint.position.y);
      ctx.rotate((joint.rotation * Math.PI) / 180);

      const { width, height } = joint.size;
      const halfW = width / 2;
      const halfH = height / 2;

      // Different styles for different joint types
      switch (joint.jointType) {
        case 'glue-tab':
          ctx.fillStyle = isSelected ? 'rgba(33, 150, 243, 0.3)' : 'rgba(255, 193, 7, 0.3)';
          ctx.strokeStyle = isSelected ? '#2196F3' : '#FFC107';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-halfW, halfH);
          ctx.lineTo(-halfW * 0.7, -halfH);
          ctx.lineTo(halfW * 0.7, -halfH);
          ctx.lineTo(halfW, halfH);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;

        case 'slot':
          ctx.strokeStyle = isSelected ? '#2196F3' : '#795548';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-halfW, 0);
          ctx.lineTo(halfW, 0);
          ctx.stroke();
          break;

        case 'rivet':
          ctx.fillStyle = isSelected ? '#2196F3' : '#607D8B';
          ctx.beginPath();
          ctx.arc(0, 0, Math.min(halfW, halfH), 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'hinge':
          ctx.strokeStyle = isSelected ? '#2196F3' : '#009688';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          ctx.rect(-halfW, -halfH, width, height);
          ctx.stroke();
          break;

        default:
          ctx.fillStyle = isSelected ? 'rgba(33, 150, 243, 0.3)' : 'rgba(128, 128, 128, 0.3)';
          ctx.fillRect(-halfW, -halfH, width, height);
      }

      // Label
      ctx.fillStyle = '#333';
      ctx.font = '9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(joint.jointType, 0, halfH + 12);

      ctx.restore();
    },
    []
  );

  // Draw element based on type
  const drawElement = useCallback(
    (ctx: CanvasRenderingContext2D, element: CardElement, isSelected: boolean) => {
      if (!element.visible) return;

      switch (element.type) {
        case 'shape':
          drawShape(ctx, element as ShapeElement, isSelected);
          break;
        case 'fold':
          drawFold(ctx, element as FoldElement, isSelected);
          break;
        case 'score':
          drawScore(ctx, element as ScoreElement, isSelected);
          break;
        case 'cut':
          drawCut(ctx, element as CutElement, isSelected);
          break;
        case 'joint':
          drawJoint(ctx, element as JointElement, isSelected);
          break;
      }
    },
    [drawShape, drawFold, drawScore, drawCut, drawJoint]
  );

  // Draw preview of current tool action
  const drawPreview = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      if (!dragStart || !currentPoint) return;

      ctx.save();
      ctx.strokeStyle = '#2196F3';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);

      switch (currentTool) {
        case 'rectangle':
          const width = currentPoint.x - dragStart.x;
          const height = currentPoint.y - dragStart.y;
          ctx.strokeRect(dragStart.x, dragStart.y, width, height);
          break;

        case 'line':
        case 'fold':
        case 'score':
        case 'cut':
          ctx.beginPath();
          ctx.moveTo(dragStart.x, dragStart.y);
          ctx.lineTo(currentPoint.x, currentPoint.y);
          ctx.stroke();
          break;
      }

      ctx.restore();
    },
    [dragStart, currentPoint, currentTool]
  );

  // Main render function
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Clear canvas
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Apply transformations
    ctx.save();
    ctx.translate(canvasState.panOffset.x, canvasState.panOffset.y);
    ctx.scale(canvasState.zoom, canvasState.zoom);

    // Draw card background
    ctx.fillStyle = design.backgroundColor;
    ctx.fillRect(0, 0, design.canvasSize.width, design.canvasSize.height);
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, design.canvasSize.width, design.canvasSize.height);

    // Draw grid
    drawGrid(ctx);

    // Draw elements sorted by layer
    const sortedElements = [...design.elements].sort((a, b) => a.layer - b.layer);
    for (const element of sortedElements) {
      const isSelected = selection.elementIds.includes(element.id);
      drawElement(ctx, element, isSelected);
    }

    // Draw preview
    drawPreview(ctx);

    ctx.restore();
  }, [
    design,
    selection,
    canvasState,
    drawGrid,
    drawElement,
    drawPreview,
  ]);

  // Handle mouse down
  const handleMouseDown = (e: React.MouseEvent) => {
    const point = snapToGrid(screenToCanvas(e.clientX, e.clientY));

    if (currentTool === 'pan') {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (currentTool === 'select') {
      // Check if clicking on an element
      const clickedElement = design.elements.find((el) => {
        if (el.type === 'shape') {
          const shape = el as ShapeElement;
          // Simple bounding box check
          const bounds = getShapeBounds(shape);
          return (
            point.x >= bounds.minX &&
            point.x <= bounds.maxX &&
            point.y >= bounds.minY &&
            point.y <= bounds.maxY
          );
        }
        if (el.type === 'fold' || el.type === 'score') {
          const line = el as FoldElement | ScoreElement;
          return isPointNearLine(point, line.startPoint, line.endPoint, 10);
        }
        if (el.type === 'joint') {
          const joint = el as JointElement;
          const dist = Math.hypot(
            point.x - joint.position.x,
            point.y - joint.position.y
          );
          return dist < Math.max(joint.size.width, joint.size.height) / 2;
        }
        return false;
      });

      if (clickedElement) {
        if (e.shiftKey) {
          addToSelection(clickedElement.id);
        } else {
          setSelection({ elementIds: [clickedElement.id] });
        }
      } else {
        clearSelection();
      }
      return;
    }

    // Start drawing
    setIsDragging(true);
    setDragStart(point);
    setCurrentPoint(point);
  };

  // Handle mouse move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    if (currentTool === 'pan' && dragStart) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setCanvasState({
        panOffset: {
          x: canvasState.panOffset.x + dx,
          y: canvasState.panOffset.y + dy,
        },
      });
      setDragStart({ x: e.clientX, y: e.clientY });
      return;
    }

    const point = snapToGrid(screenToCanvas(e.clientX, e.clientY));
    setCurrentPoint(point);
  };

  // Handle mouse up
  const handleMouseUp = () => {
    if (!isDragging || !dragStart || !currentPoint) {
      setIsDragging(false);
      return;
    }

    // Create element based on tool
    if (currentTool === 'rectangle') {
      const shape: ShapeElement = {
        id: uuidv4(),
        name: 'Rectangle',
        type: 'shape',
        shapeType: 'rectangle',
        visible: true,
        locked: false,
        layer: design.elements.length,
        position: {
          x: Math.min(dragStart.x, currentPoint.x),
          y: Math.min(dragStart.y, currentPoint.y),
        },
        points: [
          { x: 0, y: 0 },
          { x: Math.abs(currentPoint.x - dragStart.x), y: 0 },
          { x: Math.abs(currentPoint.x - dragStart.x), y: Math.abs(currentPoint.y - dragStart.y) },
          { x: 0, y: Math.abs(currentPoint.y - dragStart.y) },
        ],
        fill: '#ffffff',
        stroke: '#000000',
        strokeWidth: 2,
        rotation: 0,
      };
      addElement(shape);
      pushHistory('Add rectangle');
    }

    if (currentTool === 'fold') {
      const fold: FoldElement = {
        id: uuidv4(),
        name: 'Fold',
        type: 'fold',
        foldType: 'valley',
        visible: true,
        locked: false,
        layer: design.elements.length,
        startPoint: dragStart,
        endPoint: currentPoint,
        angle: 90,
        currentAngle: 0,
        affectedElements: [],
      };
      addElement(fold);
      pushHistory('Add fold');
    }

    if (currentTool === 'score') {
      const score: ScoreElement = {
        id: uuidv4(),
        name: 'Score',
        type: 'score',
        visible: true,
        locked: false,
        layer: design.elements.length,
        startPoint: dragStart,
        endPoint: currentPoint,
        depth: 0.5,
      };
      addElement(score);
      pushHistory('Add score');
    }

    if (currentTool === 'cut') {
      const cut: CutElement = {
        id: uuidv4(),
        name: 'Cut',
        type: 'cut',
        visible: true,
        locked: false,
        layer: design.elements.length,
        points: [dragStart, currentPoint],
        isClosed: false,
      };
      addElement(cut);
      pushHistory('Add cut');
    }

    setIsDragging(false);
    setDragStart(null);
    setCurrentPoint(null);
  };

  // Handle wheel for zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(5, Math.max(0.1, canvasState.zoom * delta));
    setCanvasState({ zoom: newZoom });
  };

  // Resize canvas to fit container
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resizeObserver = new ResizeObserver(() => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      render();
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [render]);

  // Render loop
  useEffect(() => {
    render();
  }, [render]);

  // Add helper for selection
  const { addToSelection } = useStore();

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />
      <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 rounded shadow text-sm">
        Zoom: {Math.round(canvasState.zoom * 100)}%
      </div>
    </div>
  );
};

// Helper functions
function getShapeBounds(shape: ShapeElement) {
  const xs = shape.points.map((p) => p.x + shape.position.x);
  const ys = shape.points.map((p) => p.y + shape.position.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

function isPointNearLine(
  point: Point2D,
  lineStart: Point2D,
  lineEnd: Point2D,
  threshold: number
): boolean {
  const A = point.x - lineStart.x;
  const B = point.y - lineStart.y;
  const C = lineEnd.x - lineStart.x;
  const D = lineEnd.y - lineStart.y;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;

  if (lenSq !== 0) {
    param = dot / lenSq;
  }

  let xx, yy;

  if (param < 0) {
    xx = lineStart.x;
    yy = lineStart.y;
  } else if (param > 1) {
    xx = lineEnd.x;
    yy = lineEnd.y;
  } else {
    xx = lineStart.x + param * C;
    yy = lineStart.y + param * D;
  }

  const dx = point.x - xx;
  const dy = point.y - yy;
  return Math.sqrt(dx * dx + dy * dy) < threshold;
}

export default Canvas2D;
