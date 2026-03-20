import { normalizeText, titleCase } from '../../utils/formatUtils.js';

const frequencyMap = [
  { pattern: /\bod\b|\bonce daily\b/i, label: 'Once daily' },
  { pattern: /\bbd\b|\bbid\b|\btwice daily\b/i, label: 'Twice daily' },
  { pattern: /\btds\b|\btid\b|\bthree times daily\b/i, label: 'Three times daily' },
  { pattern: /\bsos\b|\bas needed\b/i, label: 'As needed' },
  { pattern: /\bhs\b|\bat bedtime\b/i, label: 'At bedtime' },
];

export function parsePrescriptionText(ocrResult = {}) {
  const lines = ocrResult.lines || [];
  const medicines = [];
  const doctorNotes = [];
  const patientDetails = {};
  const doctorDetails = {};
  const diagnoses = [];

  lines.forEach((line) => {
    const metadata = extractMetadataLine(line);
    if (metadata?.type === 'patient' && metadata.key) {
      patientDetails[metadata.key] = metadata.value;
      return;
    }
    if (metadata?.type === 'doctor' && metadata.key) {
      doctorDetails[metadata.key] = metadata.value;
      return;
    }
    if (metadata?.type === 'diagnosis') {
      diagnoses.push(metadata.value);
      return;
    }

    const parsedLine = parseMedicineLine(line);
    if (parsedLine) {
      medicines.push(parsedLine);
    } else {
      doctorNotes.push(line);
    }
  });

  return {
    medicines,
    doctorNotes,
    patientDetails,
    doctorDetails,
    diagnoses,
    rawText: ocrResult.rawText || '',
    extractedAt: new Date().toISOString(),
  };
}

export function parseMedicineLine(line = '') {
  const normalizedLine = line.trim();
  if (!normalizedLine) {
    return null;
  }

  const medicineRegex =
    /^([A-Za-z][A-Za-z0-9+\s-]{2,})\s+(\d+(?:\.\d+)?\s?(?:mg|mcg|g|ml|iu))(?:\s+([\d./]+\s?(?:tab|tablet|cap|capsule|ml|drop|puff|unit)s?))?(?:\s+(OD|BD|BID|TID|TDS|SOS|HS|once daily|twice daily|three times daily|at bedtime|as needed))?(?:\s+(before|after)\s+(food|meal|breakfast|lunch|dinner))?(?:\s+x\s+(\d+\s+(?:day|days|week|weeks|month|months)))?/i;
  const match = normalizedLine.match(medicineRegex);

  if (!match) {
    return null;
  }

  const frequency = frequencyMap.find((entry) => entry.pattern.test(normalizedLine))?.label || 'As directed';
  const routeHint = normalizeText(match[3] || '');
  const route = routeHint.includes('po') ? 'Oral' : 'Oral';
  const mealTiming = match[5] && match[6] ? `${match[5]} ${match[6]}` : '';

  return {
    name: titleCase(match[1]),
    strength: match[2],
    dosage: match[3] || '1 tablet',
    route,
    frequency,
    duration: match[7] || '',
    mealTiming,
    instructions: normalizedLine,
  };
}

function extractMetadataLine(line = '') {
  const normalizedLine = line.trim();
  if (!normalizedLine) {
    return null;
  }

  const patientPatterns = [
    { regex: /^patient\s*[:\-]\s*(.+)$/i, key: 'name' },
    { regex: /^name\s*[:\-]\s*(.+)$/i, key: 'name' },
    { regex: /^age\s*[:\-]\s*(.+)$/i, key: 'age' },
    { regex: /^sex\s*[:\-]\s*(.+)$/i, key: 'sex' },
  ];

  for (const pattern of patientPatterns) {
    const match = normalizedLine.match(pattern.regex);
    if (match) {
      return { type: 'patient', key: pattern.key, value: match[1].trim() };
    }
  }

  const doctorPatterns = [
    { regex: /^dr\.?\s+(.+)$/i, key: 'name' },
    { regex: /^doctor\s*[:\-]\s*(.+)$/i, key: 'name' },
    { regex: /^registration\s*[:\-]\s*(.+)$/i, key: 'registration' },
  ];

  for (const pattern of doctorPatterns) {
    const match = normalizedLine.match(pattern.regex);
    if (match) {
      return { type: 'doctor', key: pattern.key, value: match[1].trim() };
    }
  }

  const diagnosisMatch = normalizedLine.match(/^(diagnosis|dx)\s*[:\-]\s*(.+)$/i);
  if (diagnosisMatch) {
    return { type: 'diagnosis', value: diagnosisMatch[2].trim() };
  }

  return null;
}
