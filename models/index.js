// Data shapes used across the app. JS doesn't enforce these,
// but they document the structure stored in AsyncStorage.

export const PatientShape = {
  id: 'string',
  name: 'string',
  age: 'number',
  phone: 'string',
  address: 'string',
  aadhaar: 'string?', // optional
  createdAt: 'ISO string',
  synced: 'boolean',
};

export const PregnancyShape = {
  id: 'string',
  patientId: 'string',
  lmp: 'ISO string',
  edd: 'ISO string',
  previousPregnancies: 'number',
  createdAt: 'ISO string',
  synced: 'boolean',
};

export const BPShape = {
  id: 'string',
  patientId: 'string',
  systolic: 'number',
  diastolic: 'number',
  date: 'ISO string',
  highRisk: 'boolean',
  createdAt: 'ISO string',
  synced: 'boolean',
};

// Storage keys
export const KEYS = {
  PATIENTS: '@asha/patients',
  PREGNANCIES: '@asha/pregnancies',
  BP: '@asha/bp',
  USER: '@asha/user',
};