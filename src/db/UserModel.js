const USER_STORAGE_KEY = 'pharmaintel.users.v2026';
const inMemoryUserStore = new Map();

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readUsers() {
  if (!canUseStorage()) {
    return Array.from(inMemoryUserStore.values());
  }

  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function writeUsers(users) {
  if (!canUseStorage()) {
    users.forEach((user) => inMemoryUserStore.set(user.id, user));
    return;
  }

  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
}

export function createUserModel(overrides = {}) {
  return {
    id: overrides.id || `user-${Date.now()}`,
    fullName: overrides.fullName || 'Demo AushadhiAI User',
    age: overrides.age || 44,
    sex: overrides.sex || 'Female',
    knownConditions: overrides.knownConditions || ['Hypertension', 'Type 2 diabetes'],
    allergies: overrides.allergies || ['Penicillin'],
    chronicMedicines: overrides.chronicMedicines || ['Metformin', 'Amlodipine'],
    pregnancyStatus: overrides.pregnancyStatus || 'not-applicable',
    habits: overrides.habits || ['Moderate caffeine use'],
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function saveUser(user) {
  const users = readUsers();
  const existingIndex = users.findIndex((entry) => entry.id === user.id);
  if (existingIndex >= 0) {
    users.splice(existingIndex, 1, { ...user, lastUpdatedAt: new Date().toISOString() });
  } else {
    users.push({ ...user, lastUpdatedAt: new Date().toISOString() });
  }

  writeUsers(users);
  return user;
}

export function getUserById(userId) {
  return readUsers().find((user) => user.id === userId) || null;
}

export function seedDemoPatientProfile(userId = 'demo-patient-001') {
  const existing = getUserById(userId);
  if (existing) {
    return existing;
  }

  const demoProfile = createUserModel({
    id: userId,
    fullName: 'Ananya Mehra',
    age: 58,
    sex: 'Female',
    knownConditions: ['Type 2 diabetes', 'Hypertension', 'Hyperlipidemia'],
    allergies: ['Penicillin', 'Sulfa'],
    chronicMedicines: ['Metformin', 'Amlodipine', 'Atorvastatin'],
    habits: ['Occasional NSAID use'],
  });

  saveUser(demoProfile);
  return demoProfile;
}
