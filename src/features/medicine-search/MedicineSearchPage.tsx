/**
 * @fileoverview Premium medicine search workspace with clinical glass styling.
 */

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../../shared/EmptyState';
import PageWrapper from '../../shared/PageWrapper';
import Breadcrumb from '../../shared/Breadcrumb';
import SearchSuggestions from '../../shared/SearchSuggestions';
import { MedicineCardGrid, MedicineCardSkeletonGrid } from '../../shared/MedicineCard';
import { useMedicineSearch, type Medicine } from './useMedicineSearch';
import { useSearchFilters } from './useSearchFilters';
import FilterPanel from './FilterPanel';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import KeyboardHelp from '../hooks/KeyboardHelp';
import MobileMenu from '../hooks/MobileMenu';
import { useDebouncedValue } from '../utils/debounce';
import { generateSuggestions } from '../utils/fuzzySearch';
import { useUsageTracking } from '../utils/usageTracking';
import { errorLogger } from '@/features/services';
import {
  generateDeterministicPrice,
  generateDeterministicReviewCount,
  generateDeterministicStockStatus,
} from '../utils/deterministicValues';
import {
  MedicineInsights,
  SimilarMedicinesList,
  RiskHighlights,
  SegmentInsights,
  ManufacturerComparison,
  TrendingClasses,
  FavoriteMedicines,
  SearchHistory,
  SavedComparisons,
  localStorageService,
} from '../ai-insights';
import mockMedicinesData from '../../shared/data/mockMedicines.json';
import styles from './MedicineSearchPage.module.css';

const mockMedicines = mockMedicinesData as Medicine[];

interface FilterChip {
  id: string;
  label: string;
}

const RenderState = {
  LOADING: 'loading',
  ERROR: 'error',
  EMPTY_QUERY: 'emptyQuery',
  NO_RESULTS: 'noResults',
  RESULTS: 'results',
} as const;

type RenderStateType = typeof RenderState[keyof typeof RenderState];

function determineRenderState(
  loading: boolean,
  error: Error | null,
  query: string,
  items: Medicine[]
): RenderStateType {
  if (error) return RenderState.ERROR;
  if (query.trim() === '') return RenderState.EMPTY_QUERY;
  if (query.trim().length <= 2) return RenderState.EMPTY_QUERY;
  if (loading && items.length === 0) return RenderState.LOADING;
  if (items.length === 0) return RenderState.NO_RESULTS;
  return RenderState.RESULTS;
}

const StableMedicineCardGrid = React.memo(MedicineCardGrid);

const MedicineSearchPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [showMarketInsights, setShowMarketInsights] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  const [showSavedComparisons, setShowSavedComparisons] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [favoriteMedicineIds, setFavoriteMedicineIds] = useState<Array<string | number>>(
    () => (localStorageService.getFavorites ? localStorageService.getFavorites().map((f) => f.id) : [])
  );
  const pageSize = 8;
  const debouncedQuery = useDebouncedValue(inputValue, 300);

  const {
    filters,
    filterOptions,
    toggleSegment,
    toggleCategory,
    toggleManufacturer,
    toggleTrending,
    clearAllFilters,
    hasActiveFilters,
  } = useSearchFilters(mockMedicines);

  const tracking = useUsageTracking('MedicineSearchPage');
  const tOrFallback = useCallback(
    (key: string, fallback: string) => {
      const translated = t(key);
      return !translated || translated === key ? fallback : translated;
    },
    [t]
  );

  const handleInputChange = useCallback(
    (value: string) => {
      setInputValue(value);
      setPage(1);

      if (value.trim().length > 2) {
        try {
          const newSuggestions = generateSuggestions(value, mockMedicines, 'name', 8);
          setSuggestions(newSuggestions);
        } catch (err) {
          errorLogger.error('Failed to generate suggestions', 'MedicineSearchPage', {
            error: err instanceof Error ? err.message : 'Unknown',
          });
        }
      } else {
        setSuggestions([]);
      }
    },
    []
  );

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      setInputValue(suggestion);
      setSuggestions([]);
      setPage(1);
      tracking.trackInteraction('suggestion_selected');
    },
    [tracking]
  );

  const stableFilterParams = useMemo(
    () => ({
      segments: filters.segments,
      categories: filters.categories,
      manufacturers: filters.manufacturers,
      trending: filters.trending === true ? true : undefined,
    }),
    [filters.segments, filters.categories, filters.manufacturers, filters.trending]
  );

  const { items, loading, error, total, totalPages } = useMedicineSearch(
    debouncedQuery,
    page,
    pageSize,
    sortBy,
    sortOrder,
    stableFilterParams
  );

  const safeItems = useMemo(() => (Array.isArray(items) ? items : []), [items]);

  useEffect(() => {
    if (debouncedQuery.trim().length > 2 && safeItems.length > 0 && !loading) {
      localStorageService.addSearchHistory(debouncedQuery, safeItems.length);
    }
  }, [debouncedQuery, safeItems, loading]);

  useEffect(() => {
    if (debouncedQuery.trim().length > 2 && safeItems.length > 0 && !loading) {
      tracking.trackSearch(debouncedQuery.length, safeItems.length);
    }
  }, [debouncedQuery, safeItems, loading, tracking]);

  useEffect(() => {
    if (error && debouncedQuery.trim().length > 2) {
      errorLogger.error(`Search failed for query "${debouncedQuery}"`, 'MedicineSearchPage', {
        errorMessage: error.message,
      });
    }
  }, [error, debouncedQuery]);

  const searchTitle = useMemo(() => t('medicineSearch.title'), [t]);

  const filterChips: FilterChip[] = useMemo(() => {
    const chips: FilterChip[] = [];
    if (inputValue.trim()) {
      chips.push({ id: 'query', label: `Query: ${inputValue}` });
    }
    if (sortBy !== 'name' || sortOrder !== 'asc') {
      chips.push({ id: 'sort', label: `Sorted by ${sortBy} (${sortOrder})` });
    }
    if (filters.segments.length > 0) {
      chips.push({ id: 'segment-filter', label: `Segment: ${filters.segments.join(', ')}` });
    }
    if (filters.categories.length > 0) {
      chips.push({ id: 'category-filter', label: `Category: ${filters.categories.join(', ')}` });
    }
    if (filters.manufacturers.length > 0) {
      chips.push({
        id: 'manufacturer-filter',
        label: `Manufacturer: ${filters.manufacturers.join(', ')}`,
      });
    }
    if (filters.trending === true) {
      chips.push({ id: 'trending-filter', label: 'Trending Only' });
    }
    return chips;
  }, [inputValue, sortBy, sortOrder, filters]);

  const handleRemoveChip = useCallback(
    (chipId: string) => {
      if (chipId === 'query') {
        setInputValue('');
        setPage(1);
      } else if (chipId === 'sort') {
        setSortBy('name');
        setSortOrder('asc');
        setPage(1);
      } else if (
        chipId === 'segment-filter' ||
        chipId === 'category-filter' ||
        chipId === 'manufacturer-filter'
      ) {
        clearAllFilters();
        setPage(1);
      } else if (chipId === 'trending-filter') {
        toggleTrending();
        setPage(1);
      }
    },
    [clearAllFilters, toggleTrending]
  );

  const handleToggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  }, []);

  const displayMedicines = useMemo(
    () =>
      safeItems.map((m) => ({
        ...m,
        name: (typeof m?.name === 'string' && m.name.trim())
          ? m.name
          : (typeof m?.['title'] === 'string' && m['title'].trim() ? m['title'] : 'Unnamed medicine'),
        category: m?.category || 'General',
        manufacturer: m?.manufacturer || 'Unknown manufacturer',
        uses: m.uses ? (typeof m.uses === 'string' ? [m.uses] : m.uses) : undefined,
        isTrending: m.isTrending,
        reviewCount: generateDeterministicReviewCount(m.id, !!m.rating),
        inStock: generateDeterministicStockStatus(m.id),
        price: generateDeterministicPrice(m.id),
      })),
    [safeItems]
  );

  const handleCardClick = useCallback(
    (id: string | number) => {
      tracking.trackInteraction('medicine_details_opened');
      navigate(`/medicine/${id}`);
    },
    [navigate, tracking]
  );

  const handleCompare = useCallback(
    (id: string | number) => {
      localStorageService.createComparison([Number(id)]);
      tracking.trackInteraction('comparison_created');
    },
    [tracking]
  );

  const handleAddFavorite = useCallback(
    (id: string | number) => {
      const med = safeItems.find((m) => m.id === id);
      if (med) {
        localStorageService.toggleFavorite(med);
        tracking.trackInteraction('favorite_toggled');
        setFavoriteMedicineIds(
          localStorageService.getFavorites ? localStorageService.getFavorites().map((f) => f.id) : []
        );
      }
    },
    [safeItems, tracking]
  );

  useKeyboardShortcuts({
    onSearchFocus: () => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
        searchInputRef.current.select();
      }
    },
    onToggleFavorites: () => setShowFavorites((prev) => !prev),
    onToggleHistory: () => setShowSearchHistory((prev) => !prev),
    onShowHelp: () => setShowKeyboardHelp(true),
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderState = determineRenderState(loading, error, debouncedQuery, safeItems);

  return (
    <PageWrapper>
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-10 pb-20" style={{ backgroundColor: 'var(--background-dark)' }}>
        <Breadcrumb
          items={[
            { label: t('home.title'), path: '/' },
            { label: t('medicines.title'), path: '/medicines' },
            { label: t('medicineSearch.title') },
          ]}
        />
      <section className={styles['searchSurface']}>
        <div className={styles['searchIntro']}>
          <span className={styles['searchEyebrow']}>Clinical Search</span>
          <div>
            <h2 className={styles['searchHeading']}>{searchTitle}</h2>
            <p className={styles['searchDescription']}>
              Search medicines, surface suggestions instantly, and review results in a calmer,
              premium workspace built for healthcare decision-making.
            </p>
          </div>
        </div>
        <div className={styles['searchContainer']}>
          <div className={styles['searchInputWrapper']}>
            <span className={styles['searchIcon']} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={
                t('medicineSearch.placeholder') ||
                'Search medicines by name (e.g., Paracetamol, Ibuprofen)...'
              }
              aria-label={t('medicineSearch.ariaSearchLabel')}
              aria-autocomplete="list"
              aria-controls="medicine-search-suggestions"
              aria-haspopup="listbox"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
              className={styles['inputField']}
            />
            {loading && inputValue.trim() && (
              <span className={styles['inputLoader']} aria-hidden="true" />
            )}
            <SearchSuggestions
              suggestions={suggestions}
              onSuggestionClick={handleSuggestionClick}
              query={inputValue}
              isLoading={loading}
              listId="medicine-search-suggestions"
            />
          </div>
          <div className={styles['controlsRow']}>
            <button
              onClick={() => setShowFilterPanel(true)}
              type="button"
              title={tOrFallback('medicineSearch.filters.openFilters', 'Open filters')}
              aria-label="Open filters"
              className={styles['filterButton']}
            >
              {tOrFallback('medicineSearch.filters.label', 'Filters')}
              {hasActiveFilters && (
                <span className={styles['filterBadge']}>
                  {filters.segments.length +
                    filters.categories.length +
                    filters.manufacturers.length +
                    (filters.trending ? 1 : 0)}
                </span>
              )}
            </button>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label={t('medicineSearch.sortBy')}
              className={styles['sortControl']}
            >
              <option value="name">{t('medicineSearch.sortByName')}</option>
              <option value="id">{t('medicineSearch.sortById')}</option>
            </select>
            <button
              onClick={handleToggleSortOrder}
              type="button"
              title={`${t('medicineSearch.sortOrderLabel')}: ${
                sortOrder === 'asc'
                  ? t('medicineSearch.sortAscending')
                  : t('medicineSearch.sortDescending')
              }`}
              aria-label={`${t('medicineSearch.sortOrderLabel')}: ${
                sortOrder === 'asc'
                  ? t('medicineSearch.sortAscending')
                  : t('medicineSearch.sortDescending')
              }`}
              className={styles['accentButtonSmall']}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleSortOrder();
                }
              }}
            >
              {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
            </button>
            <button
              onClick={() => setShowKeyboardHelp(true)}
              type="button"
              title={t('keyboard.help') || 'Keyboard shortcuts (Ctrl+?)'}
              aria-label="Show keyboard shortcuts"
              className={styles['accentButtonSmall']}
            >
              Keys
            </button>
            <button
              onClick={() => setShowMobileMenu((prev) => !prev)}
              type="button"
              title={t('medicineSearch.mobileMenu') || 'Toggle menu'}
              aria-label="Toggle menu"
              className={`${styles['accentButtonSmall']} mobile-menu-btn`}
            >
              Menu
            </button>
          </div>
        </div>
      </section>

      {filterChips.length > 0 && (
        <div className={styles['filterChipsWrapper']}>
          {filterChips.map((chip) => (
            <div key={chip.id} className={styles['filterChipItem']}>
              <span>{chip.label}</span>
              <button
                onClick={() => handleRemoveChip(chip.id)}
                type="button"
                aria-label={`${t('medicineSearch.ariaRemoveFilter')}: ${chip.label}`}
                className={styles['filterChipButton']}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleRemoveChip(chip.id);
                  }
                }}
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}

      {loading && debouncedQuery.trim().length > 2 && (
        <div className={styles['loadingSurface']}>
          <div className={styles['spinner']} />
          <span className={styles['spinnerText']}>
            {t('medicineSearch.searching') || 'Searching medicines...'}
          </span>
        </div>
      )}

      {renderState === RenderState.LOADING && <MedicineCardSkeletonGrid count={pageSize} />}

      {renderState === RenderState.ERROR && (
        <>
          <EmptyState
            message={`${
              t('medicineSearch.errors.searchFailed') || 'Search failed'
            }. ${error?.message || 'Please try again.'}`}
          />
        </>
      )}

      {renderState === RenderState.EMPTY_QUERY && (
        <EmptyState
          message={
            t('medicineSearch.empty.startTyping') || 'Start typing a medicine name to search...'
          }
        />
      )}

      {renderState === RenderState.NO_RESULTS && (
        <EmptyState message={t('medicineSearch.empty.noResults', { query: inputValue })} />
      )}

      {renderState === RenderState.RESULTS && (
        <>
          <div className={styles['resultsPanel']}>
            <div className={styles['resultsPanelHeader']}>
              <div>
                <p className={styles['resultsEyebrow']}>Search Results</p>
                <h3 className={styles['resultsTitle']}>
                  {t('medicineSearch.pagination', { page, totalPages, total })}
                </h3>
              </div>
              <span className={styles['resultsStat']}>
                {safeItems.length} visible result{safeItems.length === 1 ? '' : 's'}
              </span>
            </div>

            <StableMedicineCardGrid
              medicines={displayMedicines}
              size="standard"
              onCardClick={handleCardClick}
              onCompare={handleCompare}
              onAddFavorite={handleAddFavorite}
              favorites={favoriteMedicineIds}
            />

            <div className={styles['paginationWrapper']}>
              <button
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1}
                type="button"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' && page > 1) {
                    e.preventDefault();
                    setPage((prev) => Math.max(1, prev - 1));
                  }
                }}
                className={styles['paginationButton']}
              >
                {t('medicineSearch.prevButton')}
              </button>
              <span className={styles['paginationInfoText']}>
                {t('medicineSearch.pagination', { page, totalPages, total })}
              </span>
              <button
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page >= totalPages}
                type="button"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' && page < totalPages) {
                    e.preventDefault();
                    setPage((prev) => Math.min(totalPages, prev + 1));
                  }
                }}
                className={styles['paginationButton']}
              >
                {t('medicineSearch.nextButton')}
              </button>
            </div>
          </div>

          {selectedMedicine && (
            <div className={styles['aiInsightsSection']}>
              <MedicineInsights medicine={selectedMedicine} onClose={() => setSelectedMedicine(null)} />
              <SimilarMedicinesList
                medicine={selectedMedicine}
                allMedicines={mockMedicines}
                onSelectMedicine={setSelectedMedicine}
              />
              <RiskHighlights medicine={selectedMedicine} />

              <div className={styles['aiInsightsSidePanel']}>
                <button
                  onClick={() => setShowMarketInsights(!showMarketInsights)}
                  type="button"
                  className={`${styles['aiInsightsToggleButton']} ${
                    showMarketInsights ? styles['active'] : styles['inactive']
                  }`}
                >
                  {showMarketInsights ? 'Hide' : 'Show'} Market Intelligence
                </button>
              </div>

              {showMarketInsights && (
                <div className={styles['marketInsightsGrid']}>
                  <SegmentInsights allMedicines={mockMedicines} />
                  <ManufacturerComparison allMedicines={mockMedicines} />
                  <TrendingClasses allMedicines={mockMedicines} />
                </div>
              )}

              <div className={styles['featuresToggleContainer']}>
                <div className={styles['featuresToggleButtons']}>
                  <button
                    onClick={() => setShowFavorites(!showFavorites)}
                    type="button"
                    className={`${styles['toggleButton']} ${styles['favorites']} ${
                      showFavorites ? '' : styles['inactive']
                    }`}
                  >
                    {showFavorites ? 'Hide' : 'Show'} Favorites
                  </button>

                  <button
                    onClick={() => setShowSearchHistory(!showSearchHistory)}
                    type="button"
                    className={`${styles['toggleButton']} ${styles['history']} ${
                      showSearchHistory ? '' : styles['inactive']
                    }`}
                  >
                    {showSearchHistory ? 'Hide' : 'Show'} Search History
                  </button>

                  <button
                    onClick={() => setShowSavedComparisons(!showSavedComparisons)}
                    type="button"
                    className={`${styles['toggleButton']} ${styles['comparisons']} ${
                      showSavedComparisons ? '' : styles['inactive']
                    }`}
                  >
                    {showSavedComparisons ? 'Hide' : 'Show'} Saved Comparisons
                  </button>
                </div>

                {showFavorites && (
                  <div className={styles['featurePanel']}>
                    <FavoriteMedicines
                      onSelectMedicine={setSelectedMedicine}
                      onRemove={() => {
                        // Refresh favorites.
                      }}
                    />
                  </div>
                )}

                {showSearchHistory && (
                  <div className={styles['featurePanel']}>
                    <SearchHistory
                      onSelectQuery={(query) => {
                        setInputValue(query);
                        setPage(1);
                      }}
                    />
                  </div>
                )}

                {showSavedComparisons && (
                  <div className={styles['featurePanel']}>
                    <SavedComparisons
                      medicines={mockMedicines}
                      onLoadComparison={(medicineIds) => {
                        if (medicineIds.length > 0) {
                          setSelectedMedicine(
                            mockMedicines.find((m) => m.id === medicineIds[0]) || null
                          );
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <FilterPanel
            isOpen={showFilterPanel}
            onClose={() => setShowFilterPanel(false)}
            filters={filters}
            filterOptions={filterOptions}
            onToggleSegment={toggleSegment}
            onToggleCategory={toggleCategory}
            onToggleManufacturer={toggleManufacturer}
            onToggleTrending={toggleTrending}
            onClearFilters={() => {
              clearAllFilters();
              setPage(1);
            }}
            hasActiveFilters={hasActiveFilters}
          />

          <KeyboardHelp isOpen={showKeyboardHelp} onClose={() => setShowKeyboardHelp(false)} />

          <MobileMenu isOpen={showMobileMenu} onClose={() => setShowMobileMenu(false)}>
            <div className={styles['mobileMenuActions']}>
              <button
                onClick={() => {
                  setShowFavorites(!showFavorites);
                  setShowMobileMenu(false);
                }}
                type="button"
                className={`${styles['mobileMenuAction']} ${
                  showFavorites ? styles['mobileMenuActionActive'] : ''
                }`}
              >
                {t('medicineSearch.favorites') || 'Favorites'}
              </button>
              <button
                onClick={() => {
                  setShowSearchHistory(!showSearchHistory);
                  setShowMobileMenu(false);
                }}
                type="button"
                className={`${styles['mobileMenuAction']} ${
                  showSearchHistory ? styles['mobileMenuActionActive'] : ''
                }`}
              >
                {t('medicineSearch.history') || 'History'}
              </button>
              <button
                onClick={() => {
                  setShowSavedComparisons(!showSavedComparisons);
                  setShowMobileMenu(false);
                }}
                type="button"
                className={`${styles['mobileMenuAction']} ${
                  showSavedComparisons ? styles['mobileMenuActionActive'] : ''
                }`}
              >
                {t('medicineSearch.comparisons') || 'Comparisons'}
              </button>
              <button
                onClick={() => {
                  setShowMarketInsights(!showMarketInsights);
                  setShowMobileMenu(false);
                }}
                type="button"
                className={`${styles['mobileMenuAction']} ${
                  showMarketInsights ? styles['mobileMenuActionActive'] : ''
                }`}
              >
                {t('medicineSearch.insights') || 'Market Insights'}
              </button>
            </div>
          </MobileMenu>
        </>
      )}
      </div>
    </PageWrapper>
  );
};

export default MedicineSearchPage;
