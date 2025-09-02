import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Stage, Layer, Line } from 'react-konva';
import './WhiteboardStyles.css';

const Whiteboard = () => {
  const { projectId } = useParams();
  const [lines, setLines] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pen');
  const [strokeColor, setStrokeColor] = useState('#667eea');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const stageRef = useRef();

  const handleMouseDown = (e) => {
    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();

    const newLine = {
      tool,
      points: [pos.x, pos.y],
      stroke: tool === 'eraser' ? '#ffffff' : strokeColor,
      strokeWidth: tool === 'eraser' ? strokeWidth * 3 : strokeWidth,
      globalCompositeOperation: tool === 'eraser' ? 'destination-out' : 'source-over',
    };

    setLines([...lines, newLine]);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const stage = e.target.getStage();
    const point = stage.getPointerPosition();

    setLines(prevLines => {
      const newLines = [...prevLines];
      const lastLine = newLines[newLines.length - 1];
      lastLine.points = [...lastLine.points, point.x, point.y];
      return newLines;
    });
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    setLines([]);
  };

  const downloadCanvas = () => {
    const uri = stageRef.current.toDataURL();
    const link = document.createElement('a');
    link.download = `whiteboard-${projectId}.png`;
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const colorPresets = ['#667eea', '#764ba2', '#4facfe', '#00f2fe', '#ff9a56', '#ff6b6b', '#00d2ff'];

  return (
      <div className="whiteboard-container slide-in-up">
        <div className="whiteboard-header glass-card">
          <div className="header-content">
            <div className="project-info">
              <h2 className="text-gradient">🎨 Collaborative Whiteboard</h2>
              <span className="project-id">Project {projectId}</span>
            </div>
            <div className="header-actions">
              <button onClick={clearCanvas} className="btn btn-secondary">
                <span>🗑️</span> Clear Canvas
              </button>
              <button onClick={downloadCanvas} className="btn btn-accent">
                <span>📥</span> Download
              </button>
            </div>
          </div>
        </div>

        <div className="whiteboard-tools glass-card">
          <div className="tool-group">
            <h4>Tools</h4>
            <div className="tool-buttons">
              <button
                  className={`tool-btn ${tool === 'pen' ? 'active' : ''}`}
                  onClick={() => setTool('pen')}
              >
                <span>✏️</span> Pen
              </button>
              <button
                  className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`}
                  onClick={() => setTool('eraser')}
              >
                <span>🧹</span> Eraser
              </button>
            </div>
          </div>

          <div className="tool-group">
            <h4>Colors</h4>
            <div className="color-palette">
              {colorPresets.map(color => (
                  <button
                      key={color}
                      className={`color-btn ${strokeColor === color ? 'active' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setStrokeColor(color)}
                  />
              ))}
              <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => setStrokeColor(e.target.value)}
                  className="color-picker"
                  title="Custom Color"
              />
            </div>
          </div>

          <div className="tool-group">
            <h4>Size</h4>
            <div className="size-selector">
              {[1, 2, 3, 5, 8, 12].map(size => (
                  <button
                      key={size}
                      className={`size-btn ${strokeWidth === size ? 'active' : ''}`}
                      onClick={() => setStrokeWidth(size)}
                  >
                    <div
                        className="size-preview"
                        style={{
                          width: `${Math.min(size * 2, 16)}px`,
                          height: `${Math.min(size * 2, 16)}px`,
                          backgroundColor: strokeColor
                        }}
                    />
                    {size}px
                  </button>
              ))}
            </div>
          </div>
        </div>

        <div className="whiteboard-canvas glass-card">
          <Stage
              width={Math.min(1200, window.innerWidth - 80)}
              height={Math.min(700, window.innerHeight - 300)}
              onMouseDown={handleMouseDown}
              onMousemove={handleMouseMove}
              onMouseup={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
              ref={stageRef}
              className="canvas-stage"
          >
            <Layer>
              {lines.map((line, i) => (
                  <Line
                      key={i}
                      points={line.points}
                      stroke={line.stroke}
                      strokeWidth={line.strokeWidth}
                      tension={0.5}
                      lineCap="round"
                      lineJoin="round"
                      globalCompositeOperation={line.globalCompositeOperation}
                  />
              ))}
            </Layer>
          </Stage>
        </div>

        <div className="whiteboard-status glass-card">
          <div className="status-info">
          <span className="status-item">
            <strong>Tool:</strong> {tool === 'pen' ? '✏️ Pen' : '🧹 Eraser'}
          </span>
            <span className="status-item">
            <strong>Color:</strong>
            <div className="color-indicator" style={{ backgroundColor: strokeColor }}></div>
              {strokeColor}
          </span>
            <span className="status-item">
            <strong>Size:</strong> {strokeWidth}px
          </span>
            <span className="status-item">
            <strong>Strokes:</strong> {lines.length}
          </span>
          </div>
        </div>
      </div>
  );
};

export default Whiteboard;