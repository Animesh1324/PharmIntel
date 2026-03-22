import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, getDb } from '../../config/firebase';
import type { FavoriteMedicine, SavedComparison } from './localStorageService';
import { localStorageService } from './localStorageService';
import { logger } from '../../utils/logger';

/**
 * Firebase User Data Sync Service
 * Manages syncing favorites and comparisons to Firestore per authenticated user
 * Falls back to localStorage for unauthenticated users
 */
class FirebaseUserDataService {
  private unsubscribers: { favorites?: () => void; comparisons?: () => void } = {};

  private get db() {
    return getDb();
  }

  /**
   * Check if user is authenticated
   */
  private isAuthenticated(): boolean {
    return !!auth.currentUser;
  }

  /**
   * Get current user ID
   */
  private getUserId(): string | null {
    return auth.currentUser?.uid || null;
  }

  // ============================================
  // FAVORITES MANAGEMENT
  // ============================================

  /**
   * Add or update a favorite in Firestore
   */
  async addFavoriteToFirebase(medicine: FavoriteMedicine): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User must be authenticated');
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const favoritesRef = doc(this.db, `users/${userId}/favorites/${medicine.id}`);
      await setDoc(favoritesRef, {
        ...medicine,
        addedAt: medicine.addedAt || Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      logger.error('Error adding favorite to Firebase:', { error });
      throw error;
    }
  }

  /**
   * Remove a favorite from Firestore
   */
  async removeFavoriteFromFirebase(medicineId: number): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User must be authenticated');
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const favoritesRef = doc(this.db, `users/${userId}/favorites/${medicineId}`);
      await deleteDoc(favoritesRef);
    } catch (error) {
      logger.error('Error removing favorite from Firebase:', { error });
      throw error;
    }
  }

  /**
   * Get all favorites from Firestore for current user
   */
  async getFavoritesFromFirebase(): Promise<FavoriteMedicine[]> {
    if (!this.isAuthenticated()) {
      return [];
    }

    const userId = this.getUserId();
    if (!userId) return [];

    try {
      const favoritesRef = collection(this.db, `users/${userId}/favorites`);
      const snapshot = await getDocs(favoritesRef);
      return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          addedAt: data['addedAt']?.toMillis?.() || data['addedAt'],
          updatedAt: data['updatedAt']?.toMillis?.() || data['updatedAt'],
        } as unknown as FavoriteMedicine;
      });
    } catch (error) {
      logger.error('Error fetching favorites from Firebase:', { error });
      return [];
    }
  }

  /**
   * Sync favorites: upload all cached favorites to Firestore
   */
  async syncFavoritesToFirebase(): Promise<void> {
    if (!this.isAuthenticated()) {
      return;
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const localFavorites = localStorageService.getFavorites();
      const batch = writeBatch(this.db);

      localFavorites.forEach((favorite) => {
        const ref = doc(this.db, `users/${userId}/favorites/${favorite.id}`);
        batch.set(ref, {
          ...favorite,
          addedAt: favorite.addedAt || Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
      });

      await batch.commit();
      logger.info('Favorites synced to Firebase');
    } catch (error) {
      logger.error('Error syncing favorites to Firebase:', { error });
      throw error;
    }
  }

  /**
   * Listen to real-time favorites updates from Firestore
   */
  listenToFavorites(callback: (favorites: FavoriteMedicine[]) => void): () => void {
    if (!this.isAuthenticated()) {
      return () => {};
    }

    const userId = this.getUserId();
    if (!userId) return () => {};

    try {
      const favoritesRef = collection(this.db, `users/${userId}/favorites`);
      const unsubscribe = onSnapshot(
        favoritesRef,
        (snapshot) => {
          const favorites = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
              ...data,
              addedAt: data['addedAt']?.toMillis?.() || data['addedAt'],
              updatedAt: data['updatedAt']?.toMillis?.() || data['updatedAt'],
            } as unknown as FavoriteMedicine;
          });
          callback(favorites);
        },
        (error) => {
          logger.error('Error listening to favorites:', { error });
        }
      );

      this.unsubscribers.favorites = unsubscribe;
      return unsubscribe;
    } catch (error) {
      logger.error('Error setting up favorites listener:', { error });
      return () => {};
    }
  }

  // ============================================
  // COMPARISONS MANAGEMENT
  // ============================================

  /**
   * Add or update a comparison in Firestore
   */
  async addComparisonToFirebase(comparison: SavedComparison): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User must be authenticated');
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const comparisonRef = doc(this.db, `users/${userId}/comparisons/${comparison.id}`);
      await setDoc(comparisonRef, {
        ...comparison,
        createdAt: comparison.createdAt || Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      logger.error('Error adding comparison to Firebase:', { error });
      throw error;
    }
  }

  /**
   * Update a comparison in Firestore
   */
  async updateComparisonInFirebase(comparisonId: string, updates: Partial<SavedComparison>): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User must be authenticated');
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const comparisonRef = doc(this.db, `users/${userId}/comparisons/${comparisonId}`);
      await updateDoc(comparisonRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      logger.error('Error updating comparison in Firebase:', { error });
      throw error;
    }
  }

  /**
   * Remove a comparison from Firestore
   */
  async removeComparisonFromFirebase(comparisonId: string): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('User must be authenticated');
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const comparisonRef = doc(this.db, `users/${userId}/comparisons/${comparisonId}`);
      await deleteDoc(comparisonRef);
    } catch (error) {
      logger.error('Error removing comparison from Firebase:', { error });
      throw error;
    }
  }

  /**
   * Get all comparisons from Firestore for current user
   */
  async getComparisonsFromFirebase(): Promise<SavedComparison[]> {
    if (!this.isAuthenticated()) {
      return [];
    }

    const userId = this.getUserId();
    if (!userId) return [];

    try {
      const comparisonsRef = collection(this.db, `users/${userId}/comparisons`);
      const snapshot = await getDocs(comparisonsRef);
      return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          createdAt: data['createdAt']?.toMillis?.() || data['createdAt'],
          updatedAt: data['updatedAt']?.toMillis?.() || data['updatedAt'],
        } as unknown as SavedComparison;
      });
    } catch (error) {
      logger.error('Error fetching comparisons from Firebase:', { error });
      return [];
    }
  }

  /**
   * Sync comparisons: upload all cached comparisons to Firestore
   */
  async syncComparisonsToFirebase(): Promise<void> {
    if (!this.isAuthenticated()) {
      return;
    }

    const userId = this.getUserId();
    if (!userId) return;

    try {
      const localComparisons = localStorageService.getComparisons();
      const batch = writeBatch(this.db);

      localComparisons.forEach((comparison) => {
        const ref = doc(this.db, `users/${userId}/comparisons/${comparison.id}`);
        batch.set(ref, {
          ...comparison,
          createdAt: comparison.createdAt || Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
      });

      await batch.commit();
      logger.info('Comparisons synced to Firebase');
    } catch (error) {
      logger.error('Error syncing comparisons to Firebase:', { error });
      throw error;
    }
  }

  /**
   * Listen to real-time comparisons updates from Firestore
   */
  listenToComparisons(callback: (comparisons: SavedComparison[]) => void): () => void {
    if (!this.isAuthenticated()) {
      return () => {};
    }

    const userId = this.getUserId();
    if (!userId) return () => {};

    try {
      const comparisonsRef = collection(this.db, `users/${userId}/comparisons`);
      const unsubscribe = onSnapshot(
        comparisonsRef,
        (snapshot) => {
          const comparisons = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
              ...data,
              createdAt: data['createdAt']?.toMillis?.() || data['createdAt'],
              updatedAt: data['updatedAt']?.toMillis?.() || data['updatedAt'],
            } as unknown as SavedComparison;
          });
          callback(comparisons);
        },
        (error) => {
          logger.error('Error listening to comparisons:', { error });
        }
      );

      this.unsubscribers.comparisons = unsubscribe;
      return unsubscribe;
    } catch (error) {
      logger.error('Error setting up comparisons listener:', { error });
      return () => {};
    }
  }

  // ============================================
  // FULL SYNC ON LOGIN
  // ============================================

  /**
   * Sync all user data on login: upload local data to Firestore
   */
  async syncAllDataOnLogin(): Promise<void> {
    if (!this.isAuthenticated()) {
      return;
    }

    try {
      logger.info('Syncing all user data to Firebase on login...');
      await Promise.all([this.syncFavoritesToFirebase(), this.syncComparisonsToFirebase()]);
      logger.info('All user data synced successfully');
    } catch (error) {
      logger.error('Error syncing all user data on login:', { error });
      // Don't throw - allow app to continue even if sync fails
    }
  }

  /**
   * Unsubscribe from all real-time listeners (call on logout)
   */
  unsubscribeAll(): void {
    if (this.unsubscribers.favorites) {
      this.unsubscribers.favorites();
    }
    if (this.unsubscribers.comparisons) {
      this.unsubscribers.comparisons();
    }
    this.unsubscribers = {};
  }

  /**
   * Load user data from Firestore and update localStorage (for app initialization)
   */
  async loadUserDataFromFirebase(): Promise<void> {
    if (!this.isAuthenticated()) {
      return;
    }

    try {
      logger.info('Loading user data from Firebase...');
      const [favoritesFromDb, comparisonsFromDb] = await Promise.all([
        this.getFavoritesFromFirebase(),
        this.getComparisonsFromFirebase(),
      ]);

      // Update localStorage with Firestore data
      if (favoritesFromDb.length > 0) {
        localStorageService.saveFavoritesPublic(favoritesFromDb);
      }
      if (comparisonsFromDb.length > 0) {
        localStorageService.saveComparisonsPublic(comparisonsFromDb);
      }

      logger.info('User data loaded from Firebase');
    } catch (error) {
      logger.error('Error loading user data from Firebase:', { error });
      // Don't throw - allow app to continue
    }
  }
}

// Singleton export
export const firebaseUserDataService = new FirebaseUserDataService();
export default firebaseUserDataService;
