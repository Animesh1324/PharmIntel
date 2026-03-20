export interface MedicalPalette {
  primary: string;
  primarySoft: string;
  secondary: string;
  gradient: {
    start: string;
    end: string;
    accent: string;
  };
  surface: {
    base: string;
    elevated: string;
    overlay: string;
  };
  background: {
    canvas: string;
    muted: string;
    subtle: string;
  };
  border: {
    soft: string;
    strong: string;
  };
  shadow: {
    soft: string;
    medium: string;
    strong: string;
  };
  semantic: {
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
}

export function generateMedicalPalette(): MedicalPalette {
  return {
    primary: '#1e88e5',
    primarySoft: '#d9ecff',
    secondary: '#6bc5d2',
    gradient: {
      start: '#7bd3ff',
      end: '#5a7fff',
      accent: '#2a8cff',
    },
    surface: {
      base: '#ffffff',
      elevated: 'rgb(255 255 255 / 92%)',
      overlay: 'rgb(255 255 255 / 72%)',
    },
    background: {
      canvas: '#f3f7fb',
      muted: '#eaf1f7',
      subtle: '#f9fbfd',
    },
    border: {
      soft: 'rgb(151 177 203 / 26%)',
      strong: 'rgb(125 161 194 / 36%)',
    },
    shadow: {
      soft: '0 8px 24px rgb(31 72 125 / 8%)',
      medium: '0 18px 40px rgb(27 70 118 / 12%)',
      strong: '0 26px 60px rgb(21 60 105 / 16%)',
    },
    semantic: {
      success: '#1d9b72',
      warning: '#f0a640',
      danger: '#df5b67',
      info: '#4f8ff7',
    },
  };
}

export const medicalPalette = generateMedicalPalette();
