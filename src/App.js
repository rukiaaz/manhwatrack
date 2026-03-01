import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [manhwas, setManhwas] = useState([]);
  const [newManhwa, setNewManhwa] = useState({
    title: '',
    chapter: '',
    cover: '',
    category: 'Uncategorized'
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [categories, setCategories] = useState(['Uncategorized', 'Action', 'Romance', 'Fantasy', 'Drama']);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [darkMode, setDarkMode] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  // Load data from localStorage on initial render
  useEffect(() => {
    const savedManhwas = localStorage.getItem('manhwa-tracker');
    if (savedManhwas) {
      setManhwas(JSON.parse(savedManhwas));
    }
    const savedCategories = localStorage.getItem('manhwa-categories');
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    }
    const savedDarkMode = localStorage.getItem('manhwa-darkmode');
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('manhwa-tracker', JSON.stringify(manhwas));
  }, [manhwas]);

  useEffect(() => {
    localStorage.setItem('manhwa-categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('manhwa-darkmode', JSON.stringify(darkMode));
  }, [darkMode]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewManhwa(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newManhwa.title.trim() || !newManhwa.chapter.trim()) return;

    if (editingId) {
      // Update existing manhwa
      setManhwas(manhwas.map(m => 
        m.id === editingId ? { ...m, ...newManhwa } : m
      ));
      setEditingId(null);
    } else {
      // Add new manhwa
      const manhwaToAdd = {
        ...newManhwa,
        id: Date.now(),
        lastUpdated: new Date().toLocaleDateString(),
        progress: parseInt(newManhwa.chapter) || 0
      };
      setManhwas([manhwaToAdd, ...manhwas]);
    }

    // Reset form
    setNewManhwa({ title: '', chapter: '', cover: '', category: 'Uncategorized' });
  };

  const handleDelete = (id) => {
    if (window.confirm('ARE YOU SURE YOU WANT TO DELETE THIS MANHWA?')) {
      setManhwas(manhwas.filter(m => m.id !== id));
    }
  };

  const handleEdit = (manhwa) => {
    setNewManhwa({
      title: manhwa.title,
      chapter: manhwa.chapter,
      cover: manhwa.cover || '',
      category: manhwa.category || 'Uncategorized'
    });
    setEditingId(manhwa.id);
  };

  const handleChapterUpdate = (id, newChapter) => {
    setManhwas(manhwas.map(m => 
      m.id === id 
        ? { 
            ...m, 
            chapter: newChapter, 
            progress: parseInt(newChapter) || 0,
            lastUpdated: new Date().toLocaleDateString() 
          }
        : m
    ));
  };

  const handleQuickChapter = (id, change) => {
    const manhwa = manhwas.find(m => m.id === id);
    const currentChapter = parseInt(manhwa.chapter) || 0;
    const newChapter = Math.max(0, currentChapter + change);
    handleChapterUpdate(id, newChapter.toString());
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const getFilteredAndSortedManhwas = () => {
    let filtered = manhwas.filter(manhwa => {
      const matchesSearch = manhwa.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || manhwa.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    if (filterStatus === 'recent') {
      filtered = [...filtered].sort((a, b) => 
        new Date(b.lastUpdated) - new Date(a.lastUpdated)
      );
    } else if (filterStatus === 'old') {
      filtered = [...filtered].sort((a, b) => 
        new Date(a.lastUpdated) - new Date(b.lastUpdated)
      );
    } else if (filterStatus === 'most-chapters') {
      filtered = [...filtered].sort((a, b) => 
        (parseInt(b.chapter) || 0) - (parseInt(a.chapter) || 0)
      );
    }

    return filtered;
  };

  const exportData = () => {
    const dataStr = JSON.stringify(manhwas, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `manhwa-backup-${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        setManhwas(imported);
        alert('✅ IMPORT SUCCESSFUL!');
      } catch (error) {
        alert('❌ INVALID FILE FORMAT');
      }
    };
    
    reader.readAsText(file);
  };

  const totalChapters = manhwas.reduce((sum, m) => sum + (parseInt(m.chapter) || 0), 0);
  const averageChapters = manhwas.length ? Math.round(totalChapters / manhwas.length) : 0;
  const activeToday = manhwas.filter(m => {
    const today = new Date().toLocaleDateString();
    return m.lastUpdated === today;
  }).length;

  return (
    <div className={`app ${darkMode ? 'dark-mode' : ''}`}>
      <header className="header">
        <h1 className="title">📖 MANHWA TRACKER</h1>
        <button 
          onClick={() => setDarkMode(!darkMode)}
          className="dark-mode-toggle"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
        <div className="header-decoration"></div>
      </header>

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <input
            type="text"
            name="title"
            value={newManhwa.title}
            onChange={handleInputChange}
            placeholder="MANHWA TITLE"
            className="input"
          />
          <input
            type="text"
            name="chapter"
            value={newManhwa.chapter}
            onChange={handleInputChange}
            placeholder="CURRENT CHAPTER"
            className="input"
          />
          <input
            type="text"
            name="cover"
            value={newManhwa.cover}
            onChange={handleInputChange}
            placeholder="COVER URL (OPTIONAL)"
            className="input"
          />
          <select
            name="category"
            value={newManhwa.category}
            onChange={handleInputChange}
            className="input"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="button">
          {editingId ? '✎ UPDATE MANHWA' : '➕ ADD MANHWA'}
        </button>
      </form>

      {/* Category Management */}
      <div className="categories-container">
        <div className="category-header">
          <h3>🏷️ CATEGORIES</h3>
          <div className="add-category">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="NEW CATEGORY"
              className="category-input"
            />
            <button onClick={handleAddCategory} className="add-category-btn">+</button>
          </div>
        </div>
        <div className="category-badges">
          <span 
            className={`category-badge ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            ALL
          </span>
          {categories.map(cat => (
            <span 
              key={cat}
              className={`category-badge ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </span>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{manhwas.length}</span>
          <span className="stat-label">TOTAL READING</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{totalChapters}</span>
          <span className="stat-label">TOTAL CHAPTERS</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{averageChapters}</span>
          <span className="stat-label">AVG CHAPTERS</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{activeToday}</span>
          <span className="stat-label">UPDATED TODAY</span>
        </div>
      </div>

      {/* Mini Stats */}
      <div className="reading-stats">
        <div className="mini-stat">
          <span className="number">
            {manhwas.filter(m => parseInt(m.chapter) > 0).length}
          </span>
          <span className="label">STARTED</span>
        </div>
        <div className="mini-stat">
          <span className="number">
            {manhwas.filter(m => parseInt(m.chapter) >= 100).length}
          </span>
          <span className="label">100+ CHAPS</span>
        </div>
        <div className="mini-stat">
          <span className="number">
            {manhwas.filter(m => {
              const daysSinceUpdate = Math.floor((new Date() - new Date(m.lastUpdated)) / (1000 * 60 * 60 * 24));
              return daysSinceUpdate <= 7;
            }).length}
          </span>
          <span className="label">ACTIVE</span>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="search-filter">
        <input
          type="text"
          placeholder="🔍 SEARCH MANHWA..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="all">📋 ALL</option>
          <option value="recent">🕒 RECENTLY UPDATED</option>
          <option value="old">📅 OLDEST FIRST</option>
          <option value="most-chapters">📚 MOST CHAPTERS</option>
        </select>
      </div>

      <div className="manhwa-list">
        {getFilteredAndSortedManhwas().length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <p>NO MANHWA FOUND</p>
            <p className="empty-sub">ADD SOME MANHWA TO START TRACKING</p>
          </div>
        ) : (
          getFilteredAndSortedManhwas().map(manhwa => (
            <div key={manhwa.id} className="manhwa-card">
              {manhwa.cover && (
                <img 
                  src={manhwa.cover} 
                  alt={manhwa.title}
                  className="manhwa-cover"
                  onError={(e) => e.target.style.display = 'none'}
                />
              )}
              <div className="manhwa-info">
                <h3 className="manhwa-title">{manhwa.title}</h3>
                <span className="manhwa-category">{manhwa.category || 'Uncategorized'}</span>
                
                {/* Progress Bar */}
                <div className="progress-container">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${Math.min((parseInt(manhwa.chapter) % 100) || 0, 100)}%` }}
                  ></div>
                  <span className="progress-text">
                    {parseInt(manhwa.chapter) ? `Chapter ${manhwa.chapter}` : 'Not started'}
                  </span>
                </div>

                <div className="chapter-control">
                  <span className="chapter-label">CHAPTER</span>
                  <input
                    type="text"
                    value={manhwa.chapter}
                    onChange={(e) => handleChapterUpdate(manhwa.id, e.target.value)}
                    className="chapter-input"
                  />
                </div>

                {/* Quick Controls */}
                <div className="quick-controls">
                  <button 
                    onClick={() => handleQuickChapter(manhwa.id, -1)}
                    className="quick-btn"
                    disabled={!parseInt(manhwa.chapter) || parseInt(manhwa.chapter) <= 0}
                  >
                    -1
                  </button>
                  <button 
                    onClick={() => handleQuickChapter(manhwa.id, 1)}
                    className="quick-btn"
                  >
                    +1
                  </button>
                  <button 
                    onClick={() => handleQuickChapter(manhwa.id, 5)}
                    className="quick-btn"
                  >
                    +5
                  </button>
                  <button 
                    onClick={() => handleQuickChapter(manhwa.id, 10)}
                    className="quick-btn"
                  >
                    +10
                  </button>
                </div>

                <p className="last-updated">LAST UPDATED: {manhwa.lastUpdated}</p>
              </div>
              <div className="manhwa-actions">
                <button 
                  onClick={() => handleEdit(manhwa)}
                  className="action-btn edit"
                  title="Edit"
                >
                  ✎
                </button>
                <button 
                  onClick={() => handleDelete(manhwa.id)}
                  className="action-btn delete"
                  title="Delete"
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Import/Export Section */}
      <div className="import-export">
        <button onClick={exportData} className="export-btn">💾 EXPORT BACKUP</button>
        <input
          type="file"
          accept=".json"
          onChange={importData}
          id="import-file"
          style={{ display: 'none' }}
        />
        <button onClick={() => document.getElementById('import-file').click()} className="import-btn">
          📂 IMPORT BACKUP
        </button>
      </div>

      <div className="footer">
        <p>💾 SAVED OFFLINE • ALL DATA STORED LOCALLY</p>
        <p className="footer-small">📱 {manhwas.length} MANHWA • {totalChapters} CHAPTERS</p>
      </div>
    </div>
  );
};

export default App;