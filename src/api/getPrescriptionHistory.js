import { getPrescriptionHistoryByUser } from '../db/PrescriptionModel.js';
import { getUserById, seedDemoPatientProfile } from '../db/UserModel.js';

export async function getPrescriptionHistory({ userId }) {
  const patientProfile = getUserById(userId) || seedDemoPatientProfile(userId);
  const history = getPrescriptionHistoryByUser(userId);

  const timeline = history
    .map((record) => ({
      date: record.uploadedAt,
      medicineCount: (record.mappedMedicines || []).length,
      spend: record.analysis?.pricing?.totals?.oneMg || 0,
      riskScore: record.analysis?.riskPrediction?.riskScore || record.analysis?.safety?.riskScore || 0,
    }))
    .reverse();

  const alerts = history.flatMap((record) => record.analysis?.safety?.alerts || []).slice(0, 6);

  return {
    patientProfile,
    history,
    analytics: {
      totalPrescriptions: history.length,
      timeline,
      averageRiskScore:
        timeline.length > 0
          ? Math.round(timeline.reduce((sum, item) => sum + item.riskScore, 0) / timeline.length)
          : 0,
      lifetimeSpend: timeline.reduce((sum, item) => sum + item.spend, 0),
      alerts,
    },
  };
}
