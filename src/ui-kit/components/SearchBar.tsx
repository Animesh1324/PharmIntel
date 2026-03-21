import { useId, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import styles from './SearchBar.module.css';

export interface SearchSuggestion {
  id: string;
  label: string;
  meta?: string;
}

export interface SearchBarProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onSubmit' | 'value'> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  suggestions?: SearchSuggestion[];
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
  label?: string;
  hint?: string;
  loading?: boolean;
  clearable?: boolean;
}

export function SearchBar({
  value,
  onValueChange,
  onSubmit,
  suggestions = [],
  onSuggestionSelect,
  label,
  hint,
  loading = false,
  clearable = true,
  className,
  id,
  placeholder = 'Search medicines, companies, or conditions',
  ...props
}: SearchBarProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listId = `${inputId}-suggestions`;
  const showSuggestions = value.trim().length > 0 && suggestions.length > 0;
  const [activeIndex, setActiveIndex] = useState(-1);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(value);
  };

  const classes = [styles['root'], className || ''].filter(Boolean).join(' ');

  return (
    <form className={classes} onSubmit={handleSubmit}>
      {label ? (
        <label className={styles['label']} htmlFor={inputId}>
          {label}
        </label>
      ) : null}

      <div className={styles['shell']}>
        <span className={styles['icon']} aria-hidden="true" />
        <input
          {...props}
          id={inputId}
          className={styles['input']}
          type="search"
          value={value}
          placeholder={placeholder}
          aria-controls={showSuggestions ? listId : undefined}
          role="combobox"
          aria-autocomplete="list"
          {/* eslint-disable-next-line jsx-a11y/aria-proptypes */}
          aria-expanded={showSuggestions}
          aria-activedescendant={
            showSuggestions && activeIndex >= 0 ? `${listId}-${suggestions[activeIndex]?.id}` : undefined
          }
          onChange={(event) => {
            setActiveIndex(-1);
            onValueChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (!showSuggestions || suggestions.length === 0) return;

            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActiveIndex((prev) => (prev + 1) % suggestions.length);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
            } else if (event.key === 'Enter') {
              if (activeIndex >= 0) {
                event.preventDefault();
                const selected = suggestions[activeIndex];
                onSuggestionSelect?.(selected);
                onValueChange(selected.label);
                setActiveIndex(-1);
              }
            } else if (event.key === 'Escape') {
              setActiveIndex(-1);
            }
          }}
        />
        <div className={styles['trailing']}>
          {loading ? <span className={styles['loading']} aria-hidden="true" /> : null}
          {clearable && value ? (
            <button
              className={styles['clear']}
              onClick={() => onValueChange('')}
              type="button"
              aria-label="Clear search"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {hint ? <p className={styles['hint']}>{hint}</p> : null}

      {showSuggestions ? (
        <div
          className={styles['suggestions']}
          id={listId}
          role="listbox"
          aria-label={label || 'Search suggestions'}
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.id}
              id={`${listId}-${suggestion.id}`}
              className={[styles['suggestion'], activeIndex === index ? styles['suggestionActive'] : ''].filter(Boolean).join(' ')}
              onClick={() => onSuggestionSelect?.(suggestion)}
              role="option"
              {/* eslint-disable-next-line jsx-a11y/aria-proptypes */}
              aria-selected={activeIndex === index}
              type="button"
            >
              <span className={styles['suggestionIcon']} aria-hidden="true">
                {suggestion.label.slice(0, 2).toUpperCase()}
              </span>
              <span className={styles['suggestionCopy']}>
                <span className={styles['suggestionLabel']}>{suggestion.label}</span>
                {suggestion.meta ? (
                  <span className={styles['suggestionMeta']}>{suggestion.meta}</span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </form>
  );
}
