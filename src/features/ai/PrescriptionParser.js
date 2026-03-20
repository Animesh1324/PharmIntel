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

  lines.forEach((line) => {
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
    /^([A-Za-z][A-Za-z0-9+\s-]{2,})\s+(\d+\s?(?:mg|mcg|g|ml))(?:\s+([A-Za-z0-9/]+))?(?:\s+(OD|BD|BID|TID|TDS|SOS|HS|once daily|twice daily|three times daily|at bedtime|as needed))?(?:\s+x\s+(\d+\s+\w+))?/i;
  const match = normalizedLine.match(medicineRegex);

  if (!match) {
    return null;
  }

  const frequency = frequencyMap.find((entry) => entry.pattern.test(normalizedLine))?.label || 'As directed';
  const routeHint = normalizeText(match[3] || '');
  const route = routeHint.includes('po') ? 'Oral' : 'Oral';

  return {
    name: titleCase(match[1]),
    strength: match[2],
    dosage: match[3] || '1 tablet',
    route,
    frequency,
    duration: match[5] || '',
    instructions: normalizedLine,
  };
}
