import { buildMockContext, buildMockReport } from '../src/features/prescription/aiAnalysisTestUtils';
import { analyzePrescription } from '../src/features/prescription/aiAnalysisService';

async function main() {
  const context = buildMockContext();

  // Uncomment to hit live model via proxy (ensure VITE_OPENAI_PROXY_URL configured):
  // const live = await analyzePrescription(context);
  // console.log('LIVE check_7:', JSON.stringify(live.report.check_7_lifestyle_optimization, null, 2));
  // console.log('LIVE check_8:', JSON.stringify(live.report.check_8_clinical_monitoring, null, 2));

  // Offline schema smoke using mocks
  const mock = buildMockReport();
  console.log('MOCK check_7:', JSON.stringify(mock.check_7_lifestyle_optimization, null, 2));
  console.log('MOCK check_8:', JSON.stringify(mock.check_8_clinical_monitoring, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
