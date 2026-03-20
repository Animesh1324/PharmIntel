import React from 'react';
import { useTranslation } from 'react-i18next';
import type { SearchFilters, FilterOption } from './useSearchFilters';
import './styles/FilterPanel.css';

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: SearchFilters;
  filterOptions: {
    segments: FilterOption[];
    categories: FilterOption[];
    manufacturers: FilterOption[];
    trendingCount: number;
  };
  onToggleSegment: (segment: string) => void;
  onToggleCategory: (category: string) => void;
  onToggleManufacturer: (manufacturer: string) => void;
  onToggleTrending: () => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

/**
 * FilterPanel Component
 * Displays advanced search filters for medicines
 */
export const FilterPanel: React.FC<FilterPanelProps> = ({
  isOpen,
  onClose,
  filters,
  filterOptions,
  onToggleSegment,
  onToggleCategory,
  onToggleManufacturer,
  onToggleTrending,
  onClearFilters,
  hasActiveFilters,
}) => {
  const { t } = useTranslation();

  if (!isOpen) {
    return null;
  }

  return (
    <div className="filter-panel-overlay" onClick={onClose}>
      <div className="filter-panel" onClick={(e) => e.stopPropagation()}>
        <div className="filter-panel__header">
          <h2 className="filter-panel__title">{t('medicineSearch.filters.title') || 'Filters'}</h2>
          <button
            className="filter-panel__close"
            onClick={onClose}
            type="button"
            aria-label="Close filters"
          >
            ✕
          </button>
        </div>

        <div className="filter-panel__content">
          {/* Segment Filters */}
          <div className="filter-section">
            <h3 className="filter-section__title">{t('medicineSearch.filters.segment') || 'Segment'}</h3>
            <div className="filter-section__options">
              {filterOptions.segments.map((option) => (
                <label key={option.value} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.segments.includes(option.value)}
                    onChange={() => onToggleSegment(option.value)}
                  />
                  <span className="filter-checkbox__text">
                    {option.label}
                    <span className="filter-checkbox__count">({option.count})</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Category Filters */}
          <div className="filter-section">
            <h3 className="filter-section__title">{t('medicineSearch.filters.category') || 'Category'}</h3>
            <div className="filter-section__options">
              {filterOptions.categories.map((option) => (
                <label key={option.value} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(option.value)}
                    onChange={() => onToggleCategory(option.value)}
                  />
                  <span className="filter-checkbox__text">
                    {option.label}
                    <span className="filter-checkbox__count">({option.count})</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Manufacturer Filters */}
          <div className="filter-section">
            <h3 className="filter-section__title">{t('medicineSearch.filters.manufacturer') || 'Manufacturer'}</h3>
            <div className="filter-section__options">
              {filterOptions.manufacturers.map((option) => (
                <label key={option.value} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.manufacturers.includes(option.value)}
                    onChange={() => onToggleManufacturer(option.value)}
                  />
                  <span className="filter-checkbox__text">
                    {option.label}
                    <span className="filter-checkbox__count">({option.count})</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Trending Filter */}
          <div className="filter-section">
            <h3 className="filter-section__title">{t('medicineSearch.filters.trending') || 'Status'}</h3>
            <label className="filter-checkbox">
              <input
                type="checkbox"
                checked={filters.trending === true}
                onChange={onToggleTrending}
              />
              <span className="filter-checkbox__text">
                {t('medicineSearch.filters.trendingOnly') || 'Trending Only'}
                <span className="filter-checkbox__count">({filterOptions.trendingCount})</span>
              </span>
            </label>
          </div>
        </div>

        <div className="filter-panel__footer">
          {hasActiveFilters && (
            <button
              className="filter-panel__clear"
              onClick={onClearFilters}
              type="button"
            >
              {t('medicineSearch.filters.clearAll') || 'Clear All'}
            </button>
          )}
          <button className="filter-panel__apply" onClick={onClose} type="button">
            {t('medicineSearch.filters.done') || 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
