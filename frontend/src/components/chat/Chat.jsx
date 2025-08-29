import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../../services/api';

const getSocket = () => {
  const token = localStorage.getItem('token');
  return io('http://localhost:3000', { autoConnect: true, auth: { token } });
};
const socket = getSocket();

export default function Chat() {
  const { projectId } = useParams();
  const [chatId, setChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    const initChat = async () => {
      try {
        // Try to find existing project chat for this project
        const res = await api.get(`/chats`, { params: { type: 'project', project: projectId, limit: 1 } });
        let chat = res.data.data?.find?.(c => c.type === 'project' && c.project?._id === projectId);
        if (!chat) {
          const created = await api.post('/chats', { type: 'project', project: projectId });
          chat = created.data.data;
        }
        setChatId(chat._id);

        // Load messages
        const msgsRes = await api.get(`/chats/${chat._id}/messages`);
        setMessages(msgsRes.data.data || []);

        // Join socket room
        socket.emit('joinRoom', { roomType: 'chat', roomId: chat._id });

        const onMessage = (payload) => {
          if (payload.chat === chat._id) {
            setMessages(prev => [...prev, payload.message]);
          }
        };
        socket.on('messageReceived', onMessage);
        return () => socket.off('messageReceived', onMessage);
      } catch (e) {
        console.error('Failed to init chat', e);
      }
    };

    initChat();
  }, [projectId]);

  const sendMessage = async () => {
    if (!text.trim() || !chatId) return;
    // Emit real-time event
    socket.emit('sendMessage', { chatId, content: text });
    // Persist via REST
    try {
      await api.post(`/chats/${chatId}/messages`, { content: text });
    } catch (e) {
      console.error('Persist message failed', e);
    }
    setText('');
  };

  return (
    <div className="page-container">
      <h2>Project Chat</h2>
      <div className="chat-box">
        {messages.map((m, idx) => (
          <div key={idx} className="chat-message">
            <span>{new Date(m.timestamp || Date.now()).toLocaleTimeString()}:</span> {m.text || m.content}
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input value={text} onChange={(e)=>setText(e.target.value)} placeholder="Type a message" />
        <button onClick={sendMessage} disabled={!chatId}>Send</button>
      </div>
    </div>
  );
}
