import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem('my-notes');
    return savedNotes ? JSON.parse(savedNotes) : [];
  });

  const [username, setUsername] = useState(() => {
    return localStorage.getItem('notes-username') || 'User';
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('notes-theme') || 'black-neon';
  });

  const [showSearchBar, setShowSearchBar] = useState(() => {
    const saved = localStorage.getItem('notes-show-search');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [editId, setEditId] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTag, setSelectedTag] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [tempUsername, setTempUsername] = useState(username);

  const settingsRef = useRef(null);
  const profileRef = useRef(null);
  const settingsBtnRef = useRef(null);
  const profileBtnRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        showSettings && 
        settingsRef.current && !settingsRef.current.contains(event.target) &&
        settingsBtnRef.current && !settingsBtnRef.current.contains(event.target)
      ) {
        setShowSettings(false);
      }
      
      if (
        showProfile && 
        profileRef.current && !profileRef.current.contains(event.target) &&
        profileBtnRef.current && !profileBtnRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings, showProfile]);

  useEffect(() => {
    document.documentElement.className = `theme-${theme}`;
    localStorage.setItem('notes-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('my-notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('notes-show-search', JSON.stringify(showSearchBar));
  }, [showSearchBar]);

  const saveUsername = (e) => {
    e.preventDefault();
    if (tempUsername.trim()) {
      setUsername(tempUsername);
      localStorage.setItem('notes-username', tempUsername);
      setShowSettings(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Apakah Anda yakin ingin logout? Nama pengguna akan di-reset menjadi "User" dan semua catatan saat ini akan dihapus.')) {
      localStorage.removeItem('notes-username');
      localStorage.removeItem('my-notes');
      setUsername('User');
      setNotes([]);
      setShowProfile(false);
      
      setEditId(null);
      setTitle('');
      setContent('');
      setCategory('');
      setTags('');
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus SEMUA catatan? Tindakan ini tidak bisa dibatalkan.')) {
      setNotes([]);
      localStorage.removeItem('my-notes');
      setShowSettings(false);
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "web_notes_backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setShowSettings(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    if (editId) {
      setNotes(notes.map(note => note.id === editId ? {
        ...note,
        title,
        content,
        category: category.trim() || 'General',
        tags: tags.split(',').map(t => t.trim()).filter(t => t !== '')
      } : note));
      setEditId(null);
    } else {
      const newNote = {
        id: Date.now(),
        title,
        content,
        category: category.trim() || 'General',
        tags: tags.split(',').map(t => t.trim()).filter(t => t !== ''),
        createdAt: '29 June 2026'
      };
      setNotes([newNote, ...notes]);
    }
    setTitle(''); setContent(''); setCategory(''); setTags('');
  };

  const handleEdit = (note) => {
    setEditId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setTags(note.tags.join(', '));
  };

  const handleDelete = (id) => {
    setNotes(notes.filter(note => note.id !== id));
    if (editId === id) { setEditId(null); setTitle(''); setContent(''); setCategory(''); setTags(''); }
  };

  const allCategories = ['All', ...new Set(notes.map(n => n.category))];
  const allTags = ['All', ...new Set(notes.flatMap(n => n.tags))];

  const filteredNotes = notes.filter(note => {
    const matchesCategory = selectedCategory === 'All' || note.category === selectedCategory;
    const matchesTag = selectedTag === 'All' || note.tags.includes(selectedTag);
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          note.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesTag && matchesSearch;
  });

  return (
    <div className="app-container">
      <header>
        <h1>📝 Web Notes App</h1>
        <div className="header-actions">
          <div 
            ref={settingsBtnRef}
            className={`header-icon ${showSettings ? 'active-icon' : ''}`} 
            onClick={() => { 
              setShowSettings(!showSettings); 
              setShowProfile(false); 
              setTempUsername(username === 'User' ? '' : username); 
            }}
          >
            ⚙️ Settings
          </div>
          <div 
            ref={profileBtnRef}
            className={`header-icon user-avatar-btn ${showProfile ? 'active-icon' : ''}`} 
            onClick={() => { setShowProfile(!showProfile); setShowSettings(false); }}
          >
            👤 <span style={{ fontSize: '13px', marginLeft: '4px' }}>{username.split(' ')[0]}</span>
          </div>
        </div>
      </header>

      {/* DROPDOWN POPUP SETTINGS */}
      {showSettings && (
        <div ref={settingsRef} className="dropdown-overlay-panel settings-pos premium-scroll">
          <h4>⚙️ Control Center</h4>
          <hr className="panel-divider" />
          
          <form onSubmit={saveUsername} style={{ marginBottom: '16px' }}>
            <label className="dropdown-label">Profile Name:</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input 
                type="text" 
                className="dropdown-input" 
                style={{ marginBottom: 0 }}
                value={tempUsername} 
                placeholder={username === 'User' ? "Ketik username kamu..." : username}
                onChange={e => setTempUsername(e.target.value)} 
                onFocus={(e) => e.target.select()} 
                required 
              />
              <button type="submit" className="btn-dropdown-primary">Set</button>
            </div>
          </form>

          <div style={{ marginBottom: '16px' }}>
            <label className="dropdown-label">Interface Theme:</label>
            <div className="theme-grid-selector">
              <button className={`theme-btn-opt t-black-neon ${theme === 'black-neon' ? 'selected' : ''}`} onClick={() => setTheme('black-neon')}>🌌 Neon</button>
              <button className={`theme-btn-opt t-light ${theme === 'light' ? 'selected' : ''}`} onClick={() => setTheme('light')}>☀️ Light</button>
              <button className={`theme-btn-opt t-lofi ${theme === 'lofi' ? 'selected' : ''}`} onClick={() => setTheme('lofi')}>📻 Lo-Fi</button>
              <button className={`theme-btn-opt t-matrix ${theme === 'matrix' ? 'selected' : ''}`} onClick={() => setTheme('matrix')}>🟢 Matrix</button>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label className="dropdown-label">Preferences:</label>
            <div className="preference-toggle-row">
              <span style={{ fontSize: '12px' }}>Show Bottom Search</span>
              <input 
                type="checkbox" 
                checked={showSearchBar} 
                onChange={() => setShowSearchBar(!showSearchBar)} 
                className="custom-toggle"
              />
            </div>
          </div>

          <div>
            <label className="dropdown-label">Data Utilities:</label>
            <div style={{ display: 'flex', gap: '6px', flexDirection: 'column' }}>
              <button onClick={handleExport} className="utility-btn-action">📥 Backup Catatan (.json)</button>
              <button onClick={handleClearAll} className="utility-btn-action util-danger">🚨 Reset Semua Catatan</button>
            </div>
          </div>
        </div>
      )}

      {/* DROPDOWN POPUP PROFIL ACC */}
      {showProfile && (
        <div ref={profileRef} className="dropdown-overlay-panel profile-pos">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
            <div className="big-avatar-placeholder">👤</div>
            <div>
              <h4 style={{ margin: 0 }}>{username}</h4>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', opacity: 0.7 }}>Active Contributor</p>
            </div>
          </div>
          <hr className="panel-divider" />
          <div className="stat-profile-row">
            <div className="stat-box-item">
              <span className="stat-number">{notes.length}</span>
              <span className="stat-desc">Total Notes</span>
            </div>
            <div className="stat-box-item">
              <span className="stat-number">{new Set(notes.map(n => n.category)).size}</span>
              <span className="stat-desc">Categories</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
            <button className="btn-dropdown-primary" style={{ width: '100%' }} onClick={() => setShowProfile(false)}>
              Close Overview
            </button>
            <button className="btn-dropdown-logout" style={{ width: '100%' }} onClick={handleLogout}>
              🚪 Logout / Switch User
            </button>
          </div>
        </div>
      )}

      <div className="main-layout">
        <div className="sidebar">
          <form onSubmit={handleSubmit} className="panel">
            <div className="panel-title">{editId ? '✏️ Edit Note' : '✨ Create New Note'}</div>
            
            <div className="input-field-wrapper">
              <span>🖊️</span>
              <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>

            <div className="input-field-wrapper">
              <span>📖</span>
              <textarea placeholder="Content, tulis isi catatan di sini..." value={content} onChange={e => setContent(e.target.value)} required />
            </div>

            <div className="input-field-wrapper">
              <span>📁</span>
              <input type="text" placeholder="Category (misal Kerja, Kuliah)" value={category} onChange={e => setCategory(e.target.value)} />
            </div>

            <div className="input-field-wrapper">
              <span>🏷️</span>
              <input type="text" placeholder="Tags (pisahkan koma, misal: penting, ide)" value={tags} onChange={e => setTags(e.target.value)} />
            </div>

            <button type="submit" className="btn-save-glow">
              {editId ? 'Update Note' : 'Save Note'}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setTitle(''); setContent(''); setCategory(''); setTags(''); }} className="btn-save-glow" style={{ borderColor: 'rgba(255,255,255,0.15)', marginTop: '8px' }}>
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="content-area">
          <div className="filter-tabs-container">
            <span style={{ fontSize: '12px', fontWeight: '600', opacity: 0.8 }}>QUICK CATEGORY:</span>
            <div className="filter-pills-row">
              {allCategories.map(cat => (
                <button 
                  key={cat} 
                  onClick={() => setSelectedCategory(cat)}
                  className={`pill-filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                >
                  {cat === 'All' ? '🌐 All Notes' : `📁 ${cat}`}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '18px', fontSize: '1.1rem', fontWeight: '600' }}>
            Notes List ({filteredNotes.length})
          </div>

          <div className="single-note-container">
            {filteredNotes.length === 0 ? (
              <p>Belum ada catatan yang cocok.</p>
            ) : (
              filteredNotes.map(note => (
                <div key={note.id} className="premium-card">
                  <div className="card-header-row">
                    <h4>{note.title}</h4>
                    <div className="card-actions-inline">
                      <button onClick={() => handleEdit(note)} className="btn-action-pill btn-edit-pill">Edit</button>
                      <button onClick={() => handleDelete(note.id)} className="btn-action-pill btn-delete-pill">Delete</button>
                    </div>
                  </div>

                  <div className="card-body-text">{note.content}</div>

                  <div className="metadata-box">
                    <div className="metadata-item">
                      <div className="meta-label">📁 Category:</div>
                      <div className="meta-value"><strong>{note.category}</strong></div>
                    </div>
                    <div className="metadata-item">
                      <div className="meta-label">🏷️ Tags:</div>
                      <div className="meta-value" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {note.tags.length > 0 ? note.tags.map(t => <span key={t} className="meta-tag-badge">#{t}</span>) : <span>-</span>}
                      </div>
                    </div>
                    <div className="metadata-item">
                      <div className="meta-label">📅 Date:</div>
                      <div className="meta-value" style={{ fontWeight: '600' }}>{note.createdAt}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <footer className="site-footer">
        <p>© 2026 Surya. All rights reserved.</p>
      </footer>

      {showSearchBar && (
        <div 
          className="bottom-search-bar" 
          style={{ 
            position: 'fixed',
            left: '50%',
            bottom: '24px',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '560px', 
            zIndex: 999,
          }}
        >
          <span style={{ fontSize: '13px', opacity: 0.7 }}>🔍</span>
          <input 
            type="text" 
            placeholder="Ketik untuk mencari catatan..." 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)} 
          />
          
          <span style={{ fontSize: '11px', whiteSpace: 'nowrap', opacity: 0.8 }}>Tag:</span>
          <select value={selectedTag} onChange={e => setSelectedTag(e.target.value)} className="bottom-filter-select">
            {allTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}

export default App;