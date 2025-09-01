
import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Stage, Layer, Line } from 'react-konva';

const Whiteboard = () => {
    const { projectId } = useParams();
    const [lines, setLines] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [tool, setTool] = useState('pen');
    const [strokeColor, setStrokeColor] = useState('#000000');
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

        // Update the last line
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

    return (
        <div className="whiteboard-container">
            <div className="whiteboard-header">
                <h2>Whiteboard - Project {projectId}</h2>
                <div>
                    <button onClick={clearCanvas} className="clear-btn" style={{ marginRight: '10px' }}>
                        Clear Canvas
                    </button>
                    <button onClick={downloadCanvas} style={{ background: '#28a745' }}>
                        Download
                    </button>
                </div>
            </div>

            <div className="whiteboard-tools">
                <button
                    className={tool === 'pen' ? 'active' : ''}
                    onClick={() => setTool('pen')}
                >
                    ✏️ Pen
                </button>
                <button
                    className={tool === 'eraser' ? 'active' : ''}
                    onClick={() => setTool('eraser')}
                >
                    🧹 Eraser
                </button>

                <input
                    type="color"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    style={{ width: '40px', height: '35px', border: 'none', borderRadius: '4px' }}
                />

                <select
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                    style={{ padding: '8px' }}
                >
                    <option value={1}>1px</option>
                    <option value={2}>2px</option>
                    <option value={3}>3px</option>
                    <option value={5}>5px</option>
                    <option value={8}>8px</option>
                    <option value={12}>12px</option>
                </select>
            </div>

            <div className="whiteboard-canvas">
                <Stage
                    width={Math.min(1200, window.innerWidth - 80)}
                    height={Math.min(700, window.innerHeight - 250)}
                    onMouseDown={handleMouseDown}
                    onMousemove={handleMouseMove}
                    onMouseup={handleMouseUp}
                    onTouchStart={handleMouseDown}
                    onTouchMove={handleMouseMove}
                    onTouchEnd={handleMouseUp}
                    ref={stageRef}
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

            <div className="whiteboard-status">
                Drawing tool: {tool === 'pen' ? '✏️ Pen' : '🧹 Eraser'} |
                Color: {strokeColor} |
                Size: {strokeWidth}px |
                Lines: {lines.length}
            </div>
        </div>
    );
};

export default Whiteboard;