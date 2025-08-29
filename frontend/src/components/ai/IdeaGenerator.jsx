import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';

export default function IdeaGenerator() {
  const { projectId } = useParams();
  const [prompt, setPrompt] = useState('');
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      // Using generic generateText route as per aiController
      const res = await api.post('/ai/generate-text', { prompt, context: { projectId } });
      const newIdea = {
        _id: Date.now().toString(),
        text: res.data?.data?.generatedText || res.data?.data?.idea || '',
      };
      setIdeas(prev => [newIdea, ...prev]);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to generate idea');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>AI Idea Generator</h2>
      <textarea value={prompt} onChange={(e)=>setPrompt(e.target.value)} placeholder="Enter topic or prompt" />
      <button onClick={handleGenerate} disabled={loading || !prompt.trim()}>
        {loading ? 'Generating...' : 'Generate'}
      </button>
      {error && <p className="error">{error}</p>}
      <div className="ideas-list">
        {ideas.map(idea => (
          <div key={idea._id} className="idea-item">{idea.text}</div>
        ))}
      </div>
    </div>
  );
}
