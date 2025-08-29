import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api from '../../services/api';

export default function Documents() {
  const { projectId } = useParams();
  const [docs, setDocs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [content, setContent] = useState('');
  const [versions, setVersions] = useState([]);

  const loadDocs = async () => {
    const res = await api.get(`/projects/${projectId}/documents`);
    setDocs(res.data.data || []);
  };

  const loadDoc = async (id) => {
    const res = await api.get(`/documents/${id}`);
    setSelected(res.data.data);
    setContent(res.data.data.currentContent || '');
    const vers = await api.get(`/documents/${id}/versions`);
    setVersions(vers.data.data || []);
  };

  const saveDoc = async () => {
    if (!selected) return;
    await api.put(`/documents/${selected._id}`, { currentContent: content });
    await loadDoc(selected._id);
  };

  useEffect(() => {
    loadDocs();
  }, [projectId]);

  return (
    <div className="page-container docs">
      <h2>Documents</h2>
      <div className="docs-layout">
        <div className="docs-list">
          <button onClick={async ()=>{ const r = await api.post(`/projects/${projectId}/documents`, { title: 'New Document', currentContent: '' }); await loadDocs(); await loadDoc(r.data.data._id);} }>+ New Document</button>
          <ul>
            {docs.map(d => (
              <li key={d._id} className={selected?._id===d._id? 'active':''} onClick={() => loadDoc(d._id)}>{d.title}</li>
            ))}
          </ul>
        </div>
        <div className="editor">
          {selected ? (
            <>
              <h3>{selected.title}</h3>
              <ReactQuill value={content} onChange={setContent} />
              <button onClick={saveDoc}>Save (creates version)</button>
              <h4>Versions</h4>
              <ul className="versions">
                {versions.map(v => (
                  <li key={v._id || v.timestamp}>
                    {new Date(v.timestamp).toLocaleString()}
                    <button onClick={async ()=>{ await api.post(`/documents/${selected._id}/versions/${v._id}/restore`); await loadDoc(selected._id); }}>Restore</button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>Select a document</p>
          )}
        </div>
      </div>
    </div>
  );
}
