import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';

const getSocket = () => {
  const token = localStorage.getItem('token');
  return io('http://localhost:3000', { autoConnect: true, auth: { token } });
};
const socket = getSocket();

export default function Whiteboard() {
  const { projectId } = useParams();
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    socket.emit('joinRoom', { roomType: 'whiteboard', roomId: projectId });

    const ctx = canvasRef.current.getContext('2d');
    const onDrawing = (data) => {
      const { x0, y0, x1, y1, color } = data;
      drawLine(ctx, x0, y0, x1, y1, color, false);
    };

    socket.on('drawing', onDrawing);

    return () => {
      socket.off('drawing', onDrawing);
    };
  }, [projectId]);

  const drawLine = (ctx, x0, y0, x1, y1, color, emit) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.closePath();

    if (!emit) return;
    socket.emit('drawing', { roomId: projectId, x0, y0, x1, y1, color });
  };

  const handleMouseDown = (e) => {
    setDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    canvasRef.current.lastX = e.clientX - rect.left;
    canvasRef.current.lastY = e.clientY - rect.top;
  };

  const handleMouseMove = (e) => {
    if (!drawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ctx = canvasRef.current.getContext('2d');
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    drawLine(ctx, canvasRef.current.lastX, canvasRef.current.lastY, x, y, '#000', true);
    canvasRef.current.lastX = x;
    canvasRef.current.lastY = y;
  };

  const handleMouseUp = () => setDrawing(false);

  return (
    <div className="page-container">
      <h2>Whiteboard</h2>
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ border: '1px solid #ccc', background: '#fff' }}
      />
    </div>
  );
}
