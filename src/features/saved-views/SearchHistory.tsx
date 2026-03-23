import React, { useState, useEffect } from 'react';
import { useUsageTracking } from '../utils/usageTracking';
import { getSearchHistory, getTopSearchQueries, clearSearchHistory } from '../services/localStorageService';
import styles from './SearchHistory.module.css';

interface SearchHistoryEntry {
  query: string;
  timestamp: number;
  resultsCount: number;
}

interface SearchHistoryProps {
  onSearchSelect: (query: string) => void;
}

const SearchHistory: React.FC<SearchHistoryProps> = ({ onSearchSelect }) => {
  const tracking = useUsageTracking('SearchHistory');
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [topQueries, setTopQueries] = useState<SearchHistoryEntry[]>([]);

  const loadHistory = () => {
    const allHistory = getSearchHistory();
    // Show last 10 unique by query
    const uniqueHistory = Array.from(
      new Map(allHistory.map(h => [h.query.toLowerCase(), h])).values()
    )
      .slice(-10)
      .reverse();

    setHistory(uniqueHistory);

    const topQueryList = getTopSearchQueries(5);
    setTopQueries(topQueryList);
  };

  useEffect(() => {
    tracking.trackView();
    loadHistory();
  }, [tracking]);

  const handleSearchSelect = (query: string) => {
    tracking.trackInteraction(`select_history_${query}`);
    onSearchSelect(query);
  };

  const handleClearHistory = () => {
    tracking.trackInteraction('clear_search_history');
    if (window.confirm('Clear all search history? This action cannot be undone.')) {
      clearSearchHistory();
      loadHistory();
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - timestamp;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  };

  if (history.length === 0 && topQueries.length === 0) {
    return (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <div className={styles['title']}>🔍 Search History</div>
        </div>
        <div className={styles['emptyState']}>No search history yet. Start searching to build history.</div>
      </div>
    );
  }

  return (
    <div className={styles['container']}>
      <div className={styles['header']}>
        <div className={styles['title']}>🔍 Search History</div>
        {history.length > 0 && (
          <button
            className={styles['clearButton']}
            onClick={handleClearHistory}
            aria-label="Clear search history"
          >
            Clear History
          </button>
        )}
      </div>

      {topQueries.length > 0 && (
        <div className={styles['section']}>
          <div className={styles['sectionTitle']}>Popular Searches</div>
          <div className={styles['topQueriesGrid']}>
            {topQueries.map(entry => (
              <div
                key={entry.query}
                className={styles['topQueryTag']}
                onClick={() => handleSearchSelect(entry.query)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSearchSelect(entry.query);
                  }
                }}
                aria-label={`Search for ${entry.query}`}
              >
                {entry.query}
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className={styles['section']}>
          <div className={styles['sectionTitle']}>Recent Searches</div>
          <div className={styles['historyList']}>
            {history.map((entry) => (
              <div
                key={`${entry.query}-${entry.timestamp}`}
                className={styles['historyItem']}
                onClick={() => handleSearchSelect(entry.query)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSearchSelect(entry.query);
                  }
                }}
                aria-label={`Re-search for ${entry.query}`}
              >
                <span className={styles['historyQuery']}>{entry.query}</span>
                <span className={styles['historyTime']}>{formatTime(entry.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchHistory;
