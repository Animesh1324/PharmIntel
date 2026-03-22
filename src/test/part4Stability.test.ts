import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockGetPrescriptionHistoryByUser,
  mockGetUserById,
  mockSeedDemoPatientProfile,
  mockSearchDrugs,
  mockCreateMedicineModel,
  mockGetDrugById,
  mockCheckDrugInteractions,
  mockBuildPrescriptionFoodPrecautions,
} = vi.hoisted(() => ({
  mockGetPrescriptionHistoryByUser: vi.fn(),
  mockGetUserById: vi.fn(),
  mockSeedDemoPatientProfile: vi.fn(),
  mockSearchDrugs: vi.fn(),
  mockCreateMedicineModel: vi.fn(),
  mockGetDrugById: vi.fn(),
  mockCheckDrugInteractions: vi.fn(),
  mockBuildPrescriptionFoodPrecautions: vi.fn(),
}));

vi.mock('../db/PrescriptionModel.js', () => ({
  getPrescriptionHistoryByUser: mockGetPrescriptionHistoryByUser,
}));

vi.mock('../db/UserModel.js', () => ({
  getUserById: mockGetUserById,
  seedDemoPatientProfile: mockSeedDemoPatientProfile,
}));

vi.mock('../db/MedicineModel.js', () => ({
  createMedicineModel: mockCreateMedicineModel,
}));

vi.mock('../features/drugEngine/DrugInfoEngine.js', () => ({
  searchDrugs: mockSearchDrugs,
  getDrugById: mockGetDrugById,
}));

vi.mock('../features/drugEngine/DrugInteractionChecker.js', () => ({
  checkDrugInteractions: mockCheckDrugInteractions,
}));

vi.mock('../features/drugEngine/FoodPrecautionEngine.js', () => ({
  buildPrescriptionFoodPrecautions: mockBuildPrescriptionFoodPrecautions,
}));

import { getPrescriptionHistory } from '../api/getPrescriptionHistory.js';
import { mapPrescriptionMedicines } from '../features/ai/MedicineMapper.js';
import { analyzeDrugSafety } from '../features/drugEngine/DrugSafetyEngine.js';

describe('PART 4 stability guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockSeedDemoPatientProfile.mockReturnValue({ id: 'seeded-user', fullName: 'Seeded User' });
    mockCreateMedicineModel.mockImplementation((_, overrides) => ({ ...overrides }));

    mockCheckDrugInteractions.mockReturnValue([]);
    mockBuildPrescriptionFoodPrecautions.mockReturnValue({
      perMedicine: [],
      aggregated: { mealTiming: [] },
    });
  });

  it('computes history comparison from the most recent records', async () => {
    mockGetUserById.mockReturnValue({ id: 'u-1', fullName: 'Patient A' });
    mockGetPrescriptionHistoryByUser.mockReturnValue([
      {
        uploadedAt: '2026-01-10T10:00:00.000Z',
        mappedMedicines: [{}, {}],
        analysis: { pricing: { totals: { oneMg: 200 } }, riskPrediction: { riskScore: 40 }, safety: { alerts: [{ id: 'a1' }] } },
      },
      {
        uploadedAt: '2026-01-15T10:00:00.000Z',
        mappedMedicines: [{}],
        analysis: { pricing: { totals: { oneMg: 260 } }, riskPrediction: { riskScore: 55 }, safety: { alerts: [{ id: 'a2' }] } },
      },
      {
        uploadedAt: null,
        mappedMedicines: [{}, {}, {}],
        analysis: { pricing: { totals: { oneMg: 999 } }, riskPrediction: { riskScore: 99 }, safety: { alerts: [{ id: 'a3' }] } },
      },
    ]);

    const result = await getPrescriptionHistory({ userId: 'u-1' });

    expect(result.analytics.timeline).toHaveLength(2);
    expect(result.analytics.timeline[0]?.date).toBe('2026-01-15T10:00:00.000Z');
    expect(result.analytics.timeline[1]?.date).toBe('2026-01-10T10:00:00.000Z');
    expect(result.analytics.comparison).toEqual({
      latestDate: '2026-01-15T10:00:00.000Z',
      previousDate: '2026-01-10T10:00:00.000Z',
      riskDelta: 15,
      spendDelta: 60,
      medicineCountDelta: -1,
    });
  });

  it('returns safe default comparison when no history exists', async () => {
    mockGetUserById.mockReturnValue(null);
    mockGetPrescriptionHistoryByUser.mockReturnValue([]);

    const result = await getPrescriptionHistory({ userId: 'u-empty' });

    expect(result.patientProfile.id).toBe('seeded-user');
    expect(result.analytics.comparison).toEqual({
      latestDate: null,
      previousDate: null,
      riskDelta: 0,
      spendDelta: 0,
      medicineCountDelta: 0,
    });
  });

  it('keeps mapper stable for malformed and valid medicine inputs', () => {
    mockSearchDrugs.mockImplementation((name) => {
      if (String(name).toLowerCase().includes('dolo')) {
        return [
          {
            id: 'drug-1',
            genericName: 'Paracetamol',
            brandNames: ['Dolo 650'],
            strengths: ['650 mg'],
            manufacturer: 'Micro Labs',
            pricing: {},
            registrations: {},
          },
        ];
      }
      return [];
    });

    const { mappedMedicines, unmatchedMedicines } = mapPrescriptionMedicines([
      { name: '   ' },
      { foo: 'bar' },
      { name: 'Dolo', strength: '650 mg' },
    ] as unknown as Array<{ name: string }>);

    expect(unmatchedMedicines).toHaveLength(2);
    expect(mappedMedicines).toHaveLength(1);
    expect(mappedMedicines[0]?.mappingConfidence).toBeGreaterThan(0);
  });

  it('keeps safety analysis stable with malformed profile and history inputs', () => {
    mockGetDrugById.mockReturnValue({
      id: 'drug-1',
      genericName: 'Paracetamol',
      therapyClass: 'Analgesic',
      contraindications: ['pregnancy caution', 'penicillin sensitivity'],
      sideEffects: { serious: ['liver injury'] },
    });

    const result = analyzeDrugSafety({
      mappedMedicines: [{ drugId: 'drug-1', strength: '1000 mg', frequency: 'Three times daily' }],
      patientProfile: null,
      history: null,
    });

    expect(result).toBeDefined();
    expect(typeof result.riskScore).toBe('number');
    expect(Array.isArray(result.monitoringChecklist)).toBe(true);
  });
});
