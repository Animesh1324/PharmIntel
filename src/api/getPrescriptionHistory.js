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
    .filter((item) => item.date)
    .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime())
    .reverse();

  const alerts = history.flatMap((record) => record.analysis?.safety?.alerts || []).slice(0, 6);
  const latest = timeline.length >= 1 ? timeline[0] : null;
  const previous = timeline.length >= 2 ? timeline[1] : null;

  const comparison = latest
    ? {
        latestDate: latest.date,
        previousDate: previous?.date || null,
        riskDelta: latest.riskScore - (previous?.riskScore || 0),
        spendDelta: latest.spend - (previous?.spend || 0),
        medicineCountDelta: latest.medicineCount - (previous?.medicineCount || 0),
      }
    : {
        latestDate: null,
        previousDate: null,
        riskDelta: 0,
        spendDelta: 0,
        medicineCountDelta: 0,
      };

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
      comparison,
    },
  };
}
