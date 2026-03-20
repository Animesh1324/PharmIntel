import { compactNumber, summarizeRiskLevel } from '../../utils/formatUtils.js';

export function analyzePatientHistory({ history = [], patientProfile = {} } = {}) {
  const repeatedTherapies = {};
  let totalSpend = 0;

  history.forEach((record) => {
    totalSpend += record.analysis?.pricing?.totals?.oneMg || 0;
    (record.mappedMedicines || []).forEach((medicine) => {
      const label = medicine.className || medicine.genericName || 'General';
      repeatedTherapies[label] = (repeatedTherapies[label] || 0) + 1;
    });
  });

  const topTherapy = Object.entries(repeatedTherapies).sort((left, right) => right[1] - left[1])[0];

  return {
    chronicBurden: history.length >= 4 ? 'High' : history.length >= 2 ? 'Moderate' : 'Low',
    totalRecordedSpend: totalSpend,
    totalRecordedSpendCompact: compactNumber(totalSpend),
    repeatTherapyFocus: topTherapy?.[0] || 'General',
    allergyLoad: (patientProfile.allergies || []).length,
  };
}

export function predictPrescriptionRisk({
  mappedMedicines = [],
  safetyReport = {},
  patientHistory = [],
  patientProfile = {},
}) {
  const historySignals = analyzePatientHistory({ history: patientHistory, patientProfile });
  const medicineCountRisk = mappedMedicines.length >= 5 ? 20 : mappedMedicines.length >= 3 ? 10 : 4;
  const historyRisk = historySignals.chronicBurden === 'High' ? 18 : historySignals.chronicBurden === 'Moderate' ? 10 : 4;
  const allergyRisk = historySignals.allergyLoad ? 8 : 0;
  const riskScore = Math.min(
    100,
    (safetyReport.riskScore || 0) + medicineCountRisk + historyRisk + allergyRisk
  );

  const insights = [
    `Predicted ${summarizeRiskLevel(riskScore).toLowerCase()} risk profile based on active medicines and patient history.`,
    `Most repeated therapy area in history: ${historySignals.repeatTherapyFocus}.`,
    `Recorded prescription spend trend: ${historySignals.totalRecordedSpendCompact} total across saved prescriptions.`,
  ];

  return {
    riskScore,
    riskLabel: summarizeRiskLevel(riskScore),
    patientHistorySummary: historySignals,
    insights,
    watchouts: [
      'Confirm adherence and affordability for long-duration treatment plans.',
      'Review duplicate therapy risk where the same class appears repeatedly.',
      'Escalate high-risk interaction pairs for clinician sign-off.',
    ],
  };
}
