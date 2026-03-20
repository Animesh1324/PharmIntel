import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useComparison } from './useComparison';
import {
  exportComparisonAsCSV,
  exportComparisonAsHTML,
  generateShareableURL,
  copyToClipboard,
} from './comparisonPdfExport';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import EmptyState from '../../shared/EmptyState';
import Toast from '../../shared/Toast';
import './ComparisonView.css';

interface ComparisonViewProps {
  medicineIds: number[];
}

export function ComparisonView({ medicineIds }: ComparisonViewProps) {
  const { t } = useTranslation();
  const { medicines, loading, error, removeMedicine, toggleFavorite } = useComparison(medicineIds);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'category'>('name');

  const sortedMedicines = useMemo(() => {
    const sorted = [...medicines];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'category') {
      sorted.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
    }
    return sorted;
  }, [medicines, sortBy]);

  const handleExportCSV = () => {
    exportComparisonAsCSV(medicines, t('comparison.export'));
    setToastMessage(t('comparison.exportedAsCSV'));
  };

  const handleExportHTML = () => {
    exportComparisonAsHTML(medicines, t('comparison.export'));
  };

  const handleShare = async () => {
    const url = generateShareableURL(medicines.map((m) => m.id));
    const copied = await copyToClipboard(url);
    setToastMessage(copied ? t('comparison.linkCopied') : t('comparison.copyFailed'));
  };

  if (loading && medicines.length === 0) {
    return <LoadingPlaceholder />;
  }

  if (error) {
    return <EmptyState message={`Error: ${error.message}`} />;
  }

  if (medicines.length === 0) {
    return <EmptyState message={`${t('comparison.noMedicines')} - ${t('comparison.selectMedicines')}`} />;
  }

  return (
    <div className="comparison-view">
      <div className="comparison-header">
        <div className="header-content">
          <span className="comparison-eyebrow">Clinical Comparison</span>
          <h1>{t('comparison.title')}</h1>
          <p className="subtitle">
            {medicines.length} {t('comparison.medicinesSelected')}
          </p>
        </div>

        <div className="header-controls">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'category')}
            className="sort-select"
            aria-label={t('comparison.sortBy')}
          >
            <option value="name">{t('comparison.sortByName')}</option>
            <option value="category">{t('comparison.sortByCategory')}</option>
          </select>

          <button
            onClick={handleShare}
            className="action-btn share-btn"
            title={t('comparison.shareComparison')}
            type="button"
          >
            {t('comparison.share')}
          </button>

          <button
            onClick={handleExportHTML}
            className="action-btn export-btn"
            title={t('comparison.exportCSV')}
            type="button"
          >
            {t('comparison.print')}
          </button>

          <button
            onClick={handleExportCSV}
            className="action-btn download-btn"
            title={t('comparison.downloadCSV')}
            type="button"
          >
            {t('comparison.download')}
          </button>
        </div>
      </div>

      <div className="comparison-table-shell">
        <div className="comparison-table-wrapper">
          <table className="comparison-table">
            <thead>
              <tr>
                <th className="sticky-col">{t('comparison.medicine')}</th>
                <th>{t('comparison.dosage')}</th>
                <th>{t('comparison.category')}</th>
                <th>{t('comparison.segment')}</th>
                <th>{t('comparison.manufacturer')}</th>
                <th>{t('comparison.uses')}</th>
                <th>{t('comparison.sideEffects')}</th>
                <th className="action-col">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {sortedMedicines.map((medicine) => (
                <tr key={medicine.id} className="comparison-row">
                  <td className="medicine-cell sticky-col">
                    <div className="medicine-info">
                      <span className="medicine-name">{medicine.name}</span>
                      {medicine.source && <span className="source-tag">{medicine.source}</span>}
                    </div>
                  </td>
                  <td>{medicine.dosage || 'N/A'}</td>
                  <td>{medicine.category || 'N/A'}</td>
                  <td>{medicine.segment || 'N/A'}</td>
                  <td>{medicine.manufacturer || 'N/A'}</td>
                  <td className="text-cell">
                    <div className="cell-content">
                      {medicine.uses ? (
                        <span title={medicine.uses}>
                          {medicine.uses.length > 100
                            ? `${medicine.uses.substring(0, 100)}...`
                            : medicine.uses}
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </div>
                  </td>
                  <td className="text-cell">
                    <div className="cell-content">
                      {medicine.sideEffects ? (
                        <span title={medicine.sideEffects}>
                          {medicine.sideEffects.length > 100
                            ? `${medicine.sideEffects.substring(0, 100)}...`
                            : medicine.sideEffects}
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </div>
                  </td>
                  <td className="action-col">
                    <div className="action-buttons">
                      <button
                        onClick={() => toggleFavorite(medicine.id, medicine.name)}
                        className={`table-icon-btn favorite-btn ${medicine.isFavorite ? 'active' : ''}`}
                        title={
                          medicine.isFavorite ? t('common.removeFavorite') : t('common.addFavorite')
                        }
                        type="button"
                      >
                        {medicine.isFavorite ? 'Saved' : 'Save'}
                      </button>
                      <button
                        onClick={() => removeMedicine(medicine.id)}
                        className="table-icon-btn remove-btn"
                        title={t('comparison.removeMedicine')}
                        type="button"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toastMessage && (
        <Toast message={toastMessage} visible={true} onDismiss={() => setToastMessage(null)} />
      )}
    </div>
  );
}
