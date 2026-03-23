import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import EmptyState from '../../shared/EmptyState';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import Breadcrumb from '../../shared/Breadcrumb';
import { MedicineCard } from '../../shared/MedicineCard';
import type { Medicine } from '../medicine-search/useMedicineSearch';

type MedicineCardReady = Pick<
  Medicine,
  | 'id'
  | 'name'
  | 'category'
  | 'manufacturer'
  | 'segment'
  | 'rating'
  | 'reviewCount'
  | 'imageUrl'
  | 'price'
  | 'inStock'
  | 'isTrending'
> & { uses?: string[] };

const MedicinesPage = () => {
  const { t } = useTranslation();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // Fetch medicines logic here (placeholder until API is wired)
      setMedicines([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load medicines');
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="universal-wrapper">
        <LoadingPlaceholder />
      </div>
    );
  }

  if (error) {
    return (
      <div className="universal-wrapper">
        <EmptyState message={t('emptyState.errorLoadingData')} />
      </div>
    );
  }

  return (
    <div className="universal-wrapper">
      <Breadcrumb
        items={[
          { label: t('home.title'), path: '/' },
          { label: t('medicines.title') },
        ]}
      />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('medicines.title')}</h1>
        <button className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 focus:outline-none mt-4 md:mt-0" type="button">
          {t('medicines.addMedicine')}
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicines.length > 0 ? (
          medicines.map((medicine) => {
            const normalizedMedicine: MedicineCardReady = {
              id: medicine.id,
              name: medicine.name,
              category: medicine.category,
              manufacturer: medicine.manufacturer,
              segment: medicine.segment,
              rating: medicine.rating,
              reviewCount: medicine.reviewCount,
              imageUrl: medicine.imageUrl,
              price: medicine.price,
              inStock: medicine.inStock,
              isTrending: medicine.isTrending,
              uses: Array.isArray(medicine.uses) ? medicine.uses : medicine.uses ? [medicine.uses] : undefined,
            };

            return (
              <div key={medicine.id} className="w-full md:w-[48%] mx-auto">
                <MedicineCard medicine={normalizedMedicine} />
              </div>
            );
          })
        ) : (
          <EmptyState message={t('medicineSearch.empty.noResults')} />
        )}
      </div>
    </div>
  );
};

export default MedicinesPage;
