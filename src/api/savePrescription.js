import { savePrescription } from '../db/PrescriptionModel.js';
import { getUserById, seedDemoPatientProfile } from '../db/UserModel.js';

export async function savePrescriptionAnalysis({ userId, draftRecord } = {}) {
  const patientProfile = getUserById(userId) || seedDemoPatientProfile(userId);
  if (!draftRecord) {
    throw new Error('No analyzed prescription available to save.');
  }

  return {
    patientProfile,
    record: savePrescription({
      ...draftRecord,
      userId,
    }),
  };
}
