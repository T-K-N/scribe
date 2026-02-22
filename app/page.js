'use client';
import { useState, useEffect } from 'react';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [screen, setScreen] = useState('home');
  const [selectedNote, setSelectedNote] = useState(null);
  const [article, setArticle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch notes from Notion on page load
  useEffect(() => {
    fetch('/api/notion')
      .then(r => r.json())
      .then(data => { setNotes(data.pages); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Call Claude to generate article from note
  const generateArticle = async (note) => {
    setSelectedNote(note);
    setArticle('');
    setIsGenerating(true);
    setScreen('preview');
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: note.title, content: note.content }),
    });
    const data = await res.json();
    setArticle(data.article);
    setIsGenerating(false);
  };

  // Copy article to clipboard
  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(article);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const styles = {
    app: { minHeight: '100vh', background: '#f5f0eb',
           fontFamily: 'Georgia, serif' },
    nav: { background: '#1a1a2e', padding: '1rem 2rem',
           display: 'flex', alignItems: 'center', gap: '1rem' },
    logo: { color: '#c9a84c', fontWeight: 'bold', fontSize: '1.4rem' },
    main: { maxWidth: '900px', margin: '0 auto', padding: '2rem' },
    card: { background: '#fff', border: '1px solid #e0d8cf',
            borderRadius: '6px', padding: '1.5rem',
            marginBottom: '1rem', cursor: 'pointer' },
    title: { fontSize: '1.1rem', fontWeight: 'bold', color: '#1a1a2e' },
    btn: { background: '#1a1a2e', color: '#c9a84c', border: 'none',
           padding: '0.6rem 1.2rem', borderRadius: '4px',
           cursor: 'pointer', fontWeight: 'bold' },
    copyBtn: { background: '#c9a84c', color: '#1a1a2e', border: 'none',
               padding: '0.7rem 2rem', borderRadius: '4px',
               cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
    panel: { background: '#fff', border: '1px solid #e0d8cf',
             borderRadius: '6px', overflow: 'hidden' },
    panelHead: { background: '#1a1a2e', padding: '0.7rem 1.2rem',
                 color: '#8b9dc3', fontSize: '0.75rem',
                 letterSpacing: '0.1em', textTransform: 'uppercase' },
    panelBody: { padding: '1.2rem', maxHeight: '60vh',
                 overflowY: 'auto', whiteSpace: 'pre-wrap',
                 fontFamily: 'Calibri, sans-serif', lineHeight: '1.7',
                 fontSize: '0.9rem', color: '#444' },
  };

  if (screen === 'home') return (
    <div style={styles.app}>
      <nav style={styles.nav}>
        <span style={styles.logo}>Scribe</span>
        <span style={{color:'#8b9dc3', fontSize:'0.8rem'}}>
          Notion → Claude → Medium
        </span>
      </nav>
      <main style={styles.main}>
        <h1 style={{color:'#1a1a2e', fontFamily:'Georgia'}}>
          Your Study Notes
        </h1>
        <p style={{color:'#888'}}>
          Click any note to transform it into a Medium article.
        </p>
        {loading && <p style={{color:'#aaa'}}>Loading from Notion...</p>}
        {notes.map(note => (
          <div key={note.id} style={styles.card}
               onClick={() => generateArticle(note)}>
            <div style={styles.title}>{note.title}</div>
            <div style={{color:'#999', fontSize:'0.85rem', marginTop:'0.3rem'}}>
              {note.content?.slice(0, 100)}...
            </div>
            <button style={{...styles.btn, marginTop:'0.8rem'}}>
              Transform →
            </button>
          </div>
        ))}
      </main>
    </div>
  );

  if (screen === 'preview') return (
    <div style={styles.app}>
      <nav style={styles.nav}>
        <span style={styles.logo}>Scribe</span>
        <button onClick={() => setScreen('home')}
                style={{...styles.btn, marginLeft:'auto'}}>
          ← Back
        </button>
      </nav>
      <main style={styles.main}>
        <h2 style={{color:'#1a1a2e'}}>{selectedNote?.title}</h2>
        <div style={styles.grid}>
          <div style={styles.panel}>
            <div style={styles.panelHead}>Original Notes</div>
            <div style={styles.panelBody}>{selectedNote?.content}</div>
          </div>
          <div style={styles.panel}>
            <div style={styles.panelHead}>
              {isGenerating ? 'Generating...' : 'Polished Article'}
            </div>
            <div style={styles.panelBody}>
              {isGenerating ? 'Claude is writing your article...' : article}
            </div>
          </div>
        </div>
        {!isGenerating && article && (
          <div style={{textAlign:'right', marginTop:'1rem'}}>
            <button style={styles.copyBtn} onClick={copyToClipboard}>
              {copied ? '✓ Copied!' : 'Copy Article'}
            </button>
            <p style={{color:'#aaa', fontSize:'0.8rem', marginTop:'0.4rem'}}>
              Paste this into Medium's editor to publish.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
