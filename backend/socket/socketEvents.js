// const Whiteboard = require('../models/Whiteboard');
//
// const setupSocketEvents = (io) => {
//     io.on('connection', (socket) => {
//         console.log(`User ${socket.user?.name || 'Unknown'} connected: ${socket.id}`);
//
//         // Join room event
//         socket.on('joinRoom', (roomId) => {
//             socket.join(roomId);
//             console.log(`User ${socket.user?.name} joined room: ${roomId}`);
//
//             // Notify others in the room
//             socket.to(roomId).emit('userJoined', {
//                 user: {
//                     id: socket.user.id,
//                     name: socket.user.name
//                 },
//                 timestamp: new Date()
//             });
//         });
//
//         // Leave room event
//         socket.on('leaveRoom', (roomId) => {
//             socket.leave(roomId);
//             console.log(`User ${socket.user?.name} left room: ${roomId}`);
//
//             // Notify others in the room
//             socket.to(roomId).emit('userLeft', {
//                 user: {
//                     id: socket.user.id,
//                     name: socket.user.name
//                 },
//                 timestamp: new Date()
//             });
//         });
//
//         // Drawing event for real-time collaboration
//         socket.on('drawing', (data) => {
//             const { roomId, ...drawingData } = data;
//
//             // Broadcast to others in the room (not including sender)
//             socket.to(roomId).emit('drawing', {
//                 ...drawingData,
//                 user: {
//                     id: socket.user.id,
//                     name: socket.user.name
//                 },
//                 timestamp: new Date()
//             });
//         });
//
//         // Canvas state update event
//         socket.on('updateCanvas', async (data) => {
//             const { roomId, canvasState } = data;
//
//             try {
//                 // Extract projectId from roomId (format: whiteboard-projectId)
//                 const projectId = roomId.replace('whiteboard-', '');
//
//                 // Find or create whiteboard for this project
//                 let whiteboard = await Whiteboard.findOne({ project: projectId });
//
//                 if (!whiteboard) {
//                     whiteboard = new Whiteboard({
//                         project: projectId,
//                         name: `Whiteboard for Project ${projectId}`,
//                         createdBy: socket.user.id,
//                         canvasState: canvasState
//                     });
//                 } else {
//                     whiteboard.canvasState = canvasState;
//                     whiteboard.lastModifiedBy = socket.user.id;
//                     whiteboard.lastModifiedAt = new Date();
//                 }
//
//                 await whiteboard.save();
//
//                 // Broadcast canvas update to others in the room
//                 socket.to(roomId).emit('canvasUpdated', {
//                     canvasState,
//                     updatedBy: {
//                         id: socket.user.id,
//                         name: socket.user.name
//                     },
//                     timestamp: new Date()
//                 });
//
//             } catch (error) {
//                 console.error('Error saving canvas state:', error);
//                 socket.emit('error', { message: 'Failed to save canvas state' });
//             }
//         });
//
//         // Load canvas state event
//         socket.on('loadCanvas', async (data) => {
//             const { roomId } = data;
//
//             try {
//                 // Extract projectId from roomId
//                 const projectId = roomId.replace('whiteboard-', '');
//
//                 // Find whiteboard for this project
//                 const whiteboard = await Whiteboard.findOne({ project: projectId });
//
//                 if (whiteboard && whiteboard.canvasState) {
//                     socket.emit('canvasLoaded', {
//                         canvasState: whiteboard.canvasState,
//                         timestamp: new Date()
//                     });
//                 } else {
//                     // Send empty canvas state
//                     socket.emit('canvasLoaded', {
//                         canvasState: { lines: [] },
//                         timestamp: new Date()
//                     });
//                 }
//
//             } catch (error) {
//                 console.error('Error loading canvas state:', error);
//                 socket.emit('error', { message: 'Failed to load canvas state' });
//             }
//         });
//
//         // Cursor position event for showing other users' cursors
//         socket.on('cursorPosition', (data) => {
//             const { roomId, position } = data;
//
//             socket.to(roomId).emit('cursorMoved', {
//                 position,
//                 user: {
//                     id: socket.user.id,
//                     name: socket.user.name
//                 }
//             });
//         });
//
//         // Disconnect event
//         socket.on('disconnect', () => {
//             console.log(`User ${socket.user?.name || 'Unknown'} disconnected: ${socket.id}`);
//         });
//     });
// };
//
// module.exports = { setupSocketEvents };