import React, { useState, useMemo } from 'react';
import type { SearchHistoryEntry } from './localStorageService';
import { localStorageService } from './localStorageService';

interface SearchHistoryProps {
  onSelectQuery?: (query: string) => void;
}

export const SearchHistory: React.FC<SearchHistoryProps> = ({ onSelectQuery }) => {
  const [recentSearches, setRecentSearches] = useState<SearchHistoryEntry[]>(localStorageService.getRecentSearches(20));
  const [topQueries, setTopQueries] = useState(localStorageService.getTopQueries(10));
  const [tab, setTab] = useState<'top' | 'recent'>('top');

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    recentSearches.forEach((entry) => {
      if (entry.category) cats.add(entry.category);
    });
    return Array.from(cats);
  }, [recentSearches]);

  // Handle search query click
  const handleQueryClick = (query: string) => {
    // Add to history (refresh)
    const resultCount = recentSearches.filter((s) => s.query.toLowerCase().includes(query.toLowerCase())).length;
    localStorageService.addSearchHistory(query, resultCount);

    // Refresh both states
    setRecentSearches(localStorageService.getRecentSearches(20));
    setTopQueries(localStorageService.getTopQueries(10));

    // Trigger callback
    onSelectQuery?.(query);
  };

  // Handle clear history
  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your search history?')) {
      localStorageService.clearSearchHistory();
      setRecentSearches([]);
      setTopQueries([]);
    }
  };

  // Empty state
  if (recentSearches.length === 0) {
    return (
      <div className="ai-empty-state">
        <div className="ai-empty-icon">🔍</div>
        <h3 className="ai-empty-title">No Search History</h3>
        <p className="ai-empty-message">Your search history will appear here as you search for medicines.</p>
      </div>
    );
  }

  return (
    <div className="ai-search-history-container">
      {/* Header */}
      <div className="ai-search-history-header">
        <h3 className="ai-search-history-title">Search History</h3>
        <button onClick={handleClearHistory} className="ai-clear-history-btn" title="Clear history">
          🗑️ Clear
        </button>
      </div>

      {/* Tabs */}
      <div className="ai-history-tabs">
        <button className={`ai-tab ${tab === 'top' ? 'active' : ''}`} onClick={() => setTab('top')}>
          🔥 Most Searched
        </button>
        <button className={`ai-tab ${tab === 'recent' ? 'active' : ''}`} onClick={() => setTab('recent')}>
          ⏱️ Recent
        </button>
      </div>

      {/* Content */}
      <div className="ai-history-content">
        {tab === 'top' && (
          <div className="ai-top-queries">
            {topQueries.length > 0 ? (
              <div className="ai-queries-list">
                {topQueries.map((item, index) => (
                  <button
                    key={`${item.query}-${index}`}
                    onClick={() => handleQueryClick(item.query)}
                    className="ai-query-item ai-top-query"
                  >
                    <div className="ai-query-rank">#{index + 1}</div>
                    <div className="ai-query-info">
                      <p className="ai-query-text">{item.query}</p>
                      <span className="ai-query-meta">{item.count} searches • Last used {formatDate(item.lastUsed)}</span>
                    </div>
                    <div className="ai-query-count">{item.count}</div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="ai-empty-message">No searches yet</p>
            )}
          </div>
        )}

        {tab === 'recent' && (
          <div className="ai-recent-searches">
            {recentSearches.length > 0 ? (
              <div className="ai-searches-list">
                {recentSearches.map((entry) => (
                  <button key={`${entry.query}-${entry.timestamp}`} onClick={() => handleQueryClick(entry.query)} className="ai-search-item">
                    <div className="ai-search-main">
                      <p className="ai-search-query">{entry.query}</p>
                      <div className="ai-search-meta">
                        <span className="ai-search-time">{formatDate(entry.timestamp)}</span>
                        {entry.resultCount > 0 && <span className="ai-search-results">{entry.resultCount} results</span>}
                        {entry.category && <span className="ai-search-category">{entry.category}</span>}
                      </div>
                    </div>
                    <div className="ai-search-arrow">→</div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="ai-empty-message">No recent searches</p>
            )}
          </div>
        )}
      </div>

      {/* Categories Section */}
      {categories.length > 0 && (
        <div className="ai-history-categories">
          <h4 className="ai-categories-title">Popular Categories</h4>
          <div className="ai-categories-grid">
            {categories.map((cat) => (
              <button key={cat} onClick={() => handleQueryClick(cat)} className="ai-category-tag">
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stats Footer */}
      <div className="ai-history-stats">
        <p>
          Total Searches: <strong>{recentSearches.length}</strong> | Unique Queries:{' '}
          <strong>{topQueries.length}</strong>
        </p>
      </div>
    </div>
  );
};

/**
 * Format date for display
 */
function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

export default SearchHistory;
