// src/features/medicine-details/useMedicineDetails.ts
import { useEffect, useState } from 'react';
import type { Medicine } from '../medicine-search/useMedicineSearch';

export interface MedicineReview {
  id: string;
  medicineId: number;
  rating: number; // 1-5
  title: string;
  content: string;
  author: string;
  helpfulCount: number;
  unhelpfulCount: number;
  createdAt: number;
}

export interface MedicineDetailsResult {
  medicine: Medicine | null;
  reviews: MedicineReview[];
  alternatives: Medicine[];
  loading: boolean;
  error: Error | null;
}

/**
 * Hook to fetch medicine details by ID
 * Includes reviews and alternative medicines
 */
export function useMedicineDetails(medicineId: number): MedicineDetailsResult {
  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [reviews, setReviews] = useState<MedicineReview[]>([]);
  const [alternatives, setAlternatives] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch main medicine details
        const medicineRes = await fetch(`/api/medicines/${medicineId}`, {
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
        });

        if (!medicineRes.ok) {
          throw new Error(`Failed to fetch medicine: ${medicineRes.statusText}`);
        }

        const medicineData = await medicineRes.json();
        setMedicine(medicineData);

        // Fetch reviews
        const reviewsRes = await fetch(
          `/api/medicines/${medicineId}/reviews`,
          { signal: controller.signal }
        );

        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json();
          setReviews(reviewsData);
        }

        // Fetch alternatives/substitutes
        if (medicineData.category) {
          const altRes = await fetch(
            `/api/medicines?category=${encodeURIComponent(medicineData.category)}&limit=5`,
            { signal: controller.signal }
          );

          if (altRes.ok) {
            const altData = await altRes.json();
            // Filter out the current medicine
            const filtered = (altData.items || altData).filter(
              (m: Medicine) => m.id !== medicineId
            );
            setAlternatives(filtered.slice(0, 4));
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();

    return () => controller.abort();
  }, [medicineId]);

  return { medicine, reviews, alternatives, loading, error };
}
