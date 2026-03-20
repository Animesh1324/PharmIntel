import { useState, useCallback } from 'react';

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  category: string;
  uses: string;
  sideEffects: string;
}

interface RecommendationResponse {
  medicines: Medicine[];
  reasoning: string;
}

// This hook handles AI-powered drug recommendations
export const useAIRecommendation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getRecommendations = useCallback(
    async (symptoms: string): Promise<RecommendationResponse | null> => {
      setLoading(true);
      setError(null);
      try {
        // Note: To use real AI, set up backend endpoint or use OpenAI API directly
        // For now, returning mock recommendations based on keywords
        const mockRecommendations: RecommendationResponse = {
          medicines: getMockRecommendations(symptoms),
          reasoning: `Based on symptoms: "${symptoms}", these medicines are recommended after consulting with a healthcare provider.`
        };
        return mockRecommendations;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to get recommendations');
        setError(error);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { getRecommendations, loading, error };
};

// Mock recommendation logic
function getMockRecommendations(symptoms: string): Medicine[] {
  const symptomLower = symptoms.toLowerCase();
  const mockMedicines: Medicine[] = [
    { id: 1, name: "Paracetamol", dosage: "500mg", category: "Analgesics", uses: "Pain relief, fever reducer", sideEffects: "Nausea, dizziness" },
    { id: 2, name: "Ibuprofen", dosage: "400mg", category: "NSAIDs", uses: "Anti-inflammatory, pain relief", sideEffects: "Stomach upset, headache" },
    { id: 16, name: "Sertraline", dosage: "50mg", category: "Antidepressants", uses: "Depression, anxiety", sideEffects: "Nausea, insomnia" },
    { id: 11, name: "Azithromycin", dosage: "500mg", category: "Antibiotics", uses: "Respiratory infections", sideEffects: "Nausea, abdominal pain" },
  ];

  if (symptomLower.includes('fever') || symptomLower.includes('pain')) {
    const med0 = mockMedicines[0];
    const med1 = mockMedicines[1];
    if (med0 && med1) return [med0, med1];
  } else if (symptomLower.includes('anxiety') || symptomLower.includes('depression')) {
    const med2 = mockMedicines[2];
    if (med2) return [med2];
  } else if (symptomLower.includes('cough') || symptomLower.includes('cold')) {
    const med3 = mockMedicines[3];
    if (med3) return [med3];
  }
  return mockMedicines.slice(0, 2);
}

// Hook for chatbot responses
export const useAIChatbot = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getChatResponse = useCallback(async (message: string): Promise<string> => {
    setLoading(true);
    setError(null);
    try {
      // Mock chatbot responses
      const response = getMockChatResponse(message);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to get chat response');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return { getChatResponse, loading, error };
};

// Mock chatbot logic
function getMockChatResponse(message: string): string {
  const msgs = message.toLowerCase();

  if (msgs.includes('hello') || msgs.includes('hi')) {
    return 'Hello! Welcome to AushadhiAI. How can I help you today? You can ask about medicines, symptoms, or general health information.';
  } else if (msgs.includes('symptoms') || msgs.includes('medicine')) {
    return 'I can help you find medicines based on your symptoms. Please describe your symptoms, and I\'ll recommend suitable medicines. Remember to consult a doctor before taking any medicine.';
  } else if (msgs.includes('side effects')) {
    return 'Side effects vary by medicine. Common ones include nausea, dizziness, and allergic reactions. Always read the medicine package insert or consult a pharmacist.';
  } else if (msgs.includes('dosage')) {
    return 'Dosage depends on age, weight, and medical condition. Always follow your doctor\'s prescription or package instructions. Never exceed recommended doses.';
  } else if (msgs.includes('help')) {
    return 'I can help you with: 1) Search medicines 2) Learn about side effects 3) Get recommendations 4) Understand dosages. What interests you?';
  }
  return 'Thank you for your question. For medical advice, please consult a healthcare professional. Is there anything else I can help you with?';
}
