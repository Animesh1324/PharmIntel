/**
 * Category Filter Component
 * Enhanced filtering UI for medicine categories and segments
 */

import { useState } from 'react';
import styles from './CategoryFilter.module.css';

export interface FilterOption {
  id: string;
  label: string;
  count: number;
}

interface CategoryFilterProps {
  categories: FilterOption[];
  selectedCategory?: string;
  onCategoryChange?: (categoryId: string | null) => void;
  label?: string;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onCategoryChange,
  label = 'Category',
}: CategoryFilterProps) {
  return (
    <div className={styles['filterGroup']}>
      <h3 className={styles['filterLabel']}>{label}</h3>
      <div className={styles['filterOptions']}>
        <button
          className={`${styles['filterOption']} ${!selectedCategory ? styles['active'] : ''}`}
          onClick={() => onCategoryChange?.(null)}
        >
          All <span className={styles['count']}>({categories.reduce((sum, c) => sum + c.count, 0)})</span>
        </button>
        {categories.map(category => (
          <button
            key={category.id}
            className={`${styles['filterOption']} ${selectedCategory === category.id ? styles['active'] : ''}`}
            onClick={() => onCategoryChange?.(category.id)}
          >
            {category.label}
            <span className={styles['count']}>({category.count})</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface SegmentFilterProps {
  segments: FilterOption[];
  selectedSegments: string[];
  onSegmentChange?: (segmentIds: string[]) => void;
  label?: string;
}

export function SegmentFilter({
  segments,
  selectedSegments,
  onSegmentChange,
  label = 'Segment',
}: SegmentFilterProps) {
  const toggleSegment = (segmentId: string) => {
    const updated = selectedSegments.includes(segmentId)
      ? selectedSegments.filter(s => s !== segmentId)
      : [...selectedSegments, segmentId];
    onSegmentChange?.(updated);
  };

  return (
    <div className={styles['filterGroup']}>
      <h3 className={styles['filterLabel']}>{label}</h3>
      <div className={styles['filterCheckboxes']}>
        {segments.map(segment => (
          <label key={segment.id} className={styles['checkbox']}>
            <input
              type="checkbox"
              checked={selectedSegments.includes(segment.id)}
              onChange={() => toggleSegment(segment.id)}
            />
            <span className={styles['checkboxLabel']}>
              {segment.label}
              <span className={styles['count']}>({segment.count})</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

interface MultiSelectFilterProps {
  options: FilterOption[];
  selectedOptions: string[];
  onOptionsChange?: (optionIds: string[]) => void;
  label?: string;
  maxDisplay?: number;
}

export function MultiSelectFilter({
  options,
  selectedOptions,
  onOptionsChange,
  label = 'Filter',
  maxDisplay = 5,
}: MultiSelectFilterProps) {
  const [expanded, setExpanded] = useState(false);
  const displayOptions = expanded ? options : options.slice(0, maxDisplay);
  const hasMore = !expanded && options.length > maxDisplay;

  const toggleOption = (optionId: string) => {
    const updated = selectedOptions.includes(optionId)
      ? selectedOptions.filter(o => o !== optionId)
      : [...selectedOptions, optionId];
    onOptionsChange?.(updated);
  };

  return (
    <div className={styles['filterGroup']}>
      <h3 className={styles['filterLabel']}>{label}</h3>
      <div className={styles['filterCheckboxes']}>
        {displayOptions.map(option => (
          <label key={option.id} className={styles['checkbox']}>
            <input
              type="checkbox"
              checked={selectedOptions.includes(option.id)}
              onChange={() => toggleOption(option.id)}
            />
            <span className={styles['checkboxLabel']}>
              {option.label}
              <span className={styles['count']}>({option.count})</span>
            </span>
          </label>
        ))}
      </div>
      {hasMore && (
        <button
          className={styles['expandBtn']}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '▼ Show less' : '▶ Show more'}
        </button>
      )}
    </div>
  );
}

interface FilterPanelProps {
  categories?: FilterOption[];
  segments?: FilterOption[];
  manufacturers?: FilterOption[];
  selectedCategory?: string;
  selectedSegments?: string[];
  selectedManufacturers?: string[];
  onCategoryChange?: (categoryId: string | null) => void;
  onSegmentChange?: (segmentIds: string[]) => void;
  onManufacturerChange?: (manufacturerIds: string[]) => void;
  onReset?: () => void;
}

export function FilterPanel({
  categories,
  segments,
  manufacturers,
  selectedCategory,
  selectedSegments = [],
  selectedManufacturers = [],
  onCategoryChange,
  onSegmentChange,
  onManufacturerChange,
  onReset,
}: FilterPanelProps) {
  const hasActiveFilters =
    selectedCategory || selectedSegments.length > 0 || selectedManufacturers.length > 0;

  return (
    <div className={styles['panel']}>
      <div className={styles['panelHeader']}>
        <h2 className={styles['panelTitle']}>Filters</h2>
        {hasActiveFilters && (
          <button className={styles['resetBtn']} onClick={onReset}>
            Reset All
          </button>
        )}
      </div>

      <div className={styles['panelContent']}>
        {categories && categories.length > 0 && (
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            label="Category"
          />
        )}

        {segments && segments.length > 0 && (
          <SegmentFilter
            segments={segments}
            selectedSegments={selectedSegments}
            onSegmentChange={onSegmentChange}
            label="Segment"
          />
        )}

        {manufacturers && manufacturers.length > 0 && (
          <MultiSelectFilter
            options={manufacturers}
            selectedOptions={selectedManufacturers}
            onOptionsChange={onManufacturerChange}
            label="Manufacturer"
            maxDisplay={6}
          />
        )}
      </div>

      {hasActiveFilters && (
        <div className={styles['activeFilters']}>
          <div className={styles['activeFiltersLabel']}>Active Filters:</div>
          <div className={styles['filterTags']}>
            {selectedCategory && (
              <span className={styles['tag']}>
                Category: {selectedCategory}
                <button onClick={() => onCategoryChange?.(null)}>×</button>
              </span>
            )}
            {selectedSegments.map(segment => (
              <span key={segment} className={styles['tag']}>
                {segment}
                <button onClick={() => onSegmentChange?.(selectedSegments.filter(s => s !== segment))}>
                  ×
                </button>
              </span>
            ))}
            {selectedManufacturers.map(mfg => (
              <span key={mfg} className={styles['tag']}>
                {mfg}
                <button onClick={() => onManufacturerChange?.(selectedManufacturers.filter(m => m !== mfg))}>
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
