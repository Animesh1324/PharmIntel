import React, { useState, useEffect } from 'react';
import { useUsageTracking } from '../utils/usageTracking';
import { getSearchHistory, getTopSearchQueries, clearSearchHistory } from '../services/localStorageService';

interface SearchHistoryEntry {
  query: string;
  timestamp: number;
  resultsCount: number;
}

interface SearchHistoryProps {
  onSearchSelect: (query: string) => void;
}

const STYLES: Record<string, React.CSSProperties> = {
  container: {
    padding: '16px',
    backgroundColor: 'var(--surface-primary)',
    borderRadius: '8px',
    border: '1px solid var(--border-soft)',
    marginBottom: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid var(--border-soft)',
    paddingBottom: '12px',
  },
  title: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: 'var(--text-primary)',
  },
  clearButton: {
    padding: '6px 12px',
    backgroundColor: 'var(--surface-secondary)',
    border: '1px solid var(--border-soft)',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    color: 'var(--text-primary)',
  },
  section: {
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    marginBottom: '12px',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  historyItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    backgroundColor: 'var(--surface-secondary)',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1px solid transparent',
  },
  historyItemHover: {
    backgroundColor: 'var(--surface-tertiary)',
    borderColor: 'var(--accent)',
  },
  historyQuery: {
    fontSize: '14px',
    color: 'var(--text-primary)',
    fontWeight: '500',
  },
  historyTime: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
  },
  topQueriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '8px',
  },
  topQueryTag: {
    padding: '8px 12px',
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    color: 'var(--accent)',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    textAlign: 'center',
    border: '1px solid rgba(96, 165, 250, 0.25)',
    transition: 'all 0.2s ease',
  },
  topQueryTagHover: {
    backgroundColor: 'rgba(96, 165, 250, 0.22)',
    borderColor: 'rgba(96, 165, 250, 0.4)',
  },
  emptyState: {
    textAlign: 'center',
    padding: '20px',
    color: 'var(--text-secondary)',
    fontSize: '13px',
  },
};

const SearchHistory: React.FC<SearchHistoryProps> = ({ onSearchSelect }) => {
  const tracking = useUsageTracking('SearchHistory');
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [topQueries, setTopQueries] = useState<SearchHistoryEntry[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoveredTopQuery, setHoveredTopQuery] = useState<string | null>(null);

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
      <div style={STYLES['container']}>
        <div style={STYLES['header']}>
          <div style={STYLES['title']}>🔍 Search History</div>
        </div>
        <div style={STYLES['emptyState']}>No search history yet. Start searching to build history.</div>
      </div>
    );
  }

  return (
    <div style={STYLES['container']}>
      <div style={STYLES['header']}>
        <div style={STYLES['title']}>🔍 Search History</div>
        {history.length > 0 && (
          <button
            style={STYLES['clearButton']}
            onClick={handleClearHistory}
            aria-label="Clear search history"
          >
            Clear History
          </button>
        )}
      </div>

      {topQueries.length > 0 && (
        <div style={STYLES['section']}>
          <div style={STYLES['sectionTitle']}>Popular Searches</div>
          <div style={STYLES['topQueriesGrid']}>
            {topQueries.map(entry => (
              <div
                key={entry.query}
                style={{
                  ...STYLES['topQueryTag'],
                  ...(hoveredTopQuery === entry.query && STYLES['topQueryTagHover']),
                }}
                onClick={() => handleSearchSelect(entry.query)}
                onMouseEnter={() => setHoveredTopQuery(entry.query)}
                onMouseLeave={() => setHoveredTopQuery(null)}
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
        <div style={STYLES['section']}>
          <div style={STYLES['sectionTitle']}>Recent Searches</div>
          <div style={STYLES['historyList']}>
            {history.map((entry, idx) => (
              <div
                key={`${entry.query}-${entry.timestamp}`}
                style={{
                  ...STYLES['historyItem'],
                  ...(hoveredIndex === idx && STYLES['historyItemHover']),
                }}
                onClick={() => handleSearchSelect(entry.query)}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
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
                <span style={STYLES['historyQuery']}>{entry.query}</span>
                <span style={STYLES['historyTime']}>{formatTime(entry.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchHistory;
