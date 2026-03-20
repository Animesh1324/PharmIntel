import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageWrapper from '../../shared/PageWrapper';
import { ComparisonView } from './ComparisonView';
import EmptyState from '../../shared/EmptyState';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import { decodeShareableURL } from './comparisonPdfExport';
import { localStorageService } from '../ai-insights/localStorageService';

export function ComparisonPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [medicineIds, setMedicineIds] = useState<number[]>([]);
  const [loadingComparison, setLoadingComparison] = useState(true);

  useEffect(() => {
    const encodedIds = searchParams.get('ids');
    if (encodedIds) {
      const ids = decodeShareableURL(encodedIds);
      setMedicineIds(ids);
    } else {
      const saved = localStorageService.getComparisons();
      if (saved && saved.length > 0) {
        const mostRecent = saved[saved.length - 1];
        if (mostRecent) {
          setMedicineIds(mostRecent.medicineIds);
        }
      }
    }
    setLoadingComparison(false);
  }, [searchParams]);

  if (loadingComparison) {
    return (
      <PageWrapper fullWidth>
        <LoadingPlaceholder />
      </PageWrapper>
    );
  }

  if (medicineIds.length === 0) {
    return (
      <PageWrapper fullWidth>
        <EmptyState
          message={`${t('comparison.noMedicines')} - ${t('comparison.selectMedicines')}`}
        />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper fullWidth>
      <ComparisonView medicineIds={medicineIds} />
    </PageWrapper>
  );
}
