import React from 'react';
import styles from './SearchSuggestions.module.css';

interface SearchSuggestionsProps {
  suggestions: string[];
  onSuggestionClick: (suggestion: string) => void;
  isLoading?: boolean;
  query: string;
  listId?: string;
}

const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  suggestions,
  onSuggestionClick,
  isLoading,
  query,
  listId = 'search-suggestions-list',
}) => {
  if (!query.trim()) {
    return null;
  }

  const showLoading = Boolean(isLoading);
  const showSuggestions = suggestions.length > 0;

  if (!showLoading && !showSuggestions) {
    return null;
  }

  return (
    <div className={styles['panel']} role="listbox" aria-label="Search suggestions" id={listId}>
      {showLoading ? (
        <div className={styles['loadingShell']} aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className={styles['loadingCard']}>
              <div className={styles['shimmer']} />
              <div className={styles['shimmerShort']} />
            </div>
          ))}
        </div>
      ) : (
        <div className={styles['list']}>
          {suggestions.map((suggestion, index) => (
            <button
              key={`${suggestion}-${index}`}
              type="button"
              onClick={() => onSuggestionClick(suggestion)}
              className={styles['item']}
              role="option"
            >
              <span className={styles['icon']} aria-hidden="true" />
              <span className={styles['copy']}>
                <span className={styles['label']}>{suggestion}</span>
                <span className={styles['meta']}>Suggested match</span>
              </span>
              <span className={styles['arrow']} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default React.memo(SearchSuggestions);
