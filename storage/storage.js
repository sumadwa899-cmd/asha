import AsyncStorage from '@react-native-async-storage/async-storage';
import { KEYS } from '../models';

// Generic helpers
async function getList(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('getList error', key, e);
    return [];
  }
}

async function setList(key, list) {
  await AsyncStorage.setItem(key, JSON.stringify(list));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Patients
export const getPatients = () => getList(KEYS.PATIENTS);
export async function addPatient(patient) {
  const list = await getPatients();
  const record = {
    id: uid(),
    createdAt: new Date().toISOString(),
    synced: false,
    ...patient,
  };
  list.push(record);
  await setList(KEYS.PATIENTS, list);
  return record;
}

// Pregnancies
export const getPregnancies = () => getList(KEYS.PREGNANCIES);
export async function addPregnancy(record) {
  const list = await getPregnancies();
  const full = {
    id: uid(),
    createdAt: new Date().toISOString(),
    synced: false,
    ...record,
  };
  list.push(full);
  await setList(KEYS.PREGNANCIES, list);
  return full;
}

// BP
export const getBPRecords = () => getList(KEYS.BP);
export async function addBP(record) {
  const list = await getBPRecords();
  const full = {
    id: uid(),
    createdAt: new Date().toISOString(),
    synced: false,
    ...record,
  };
  list.push(full);
  await setList(KEYS.BP, list);
  return full;
}

// Sync helpers
export async function countUnsynced() {
  const [p, pr, bp] = await Promise.all([
    getPatients(),
    getPregnancies(),
    getBPRecords(),
  ]);
  return (
    p.filter((x) => !x.synced).length +
    pr.filter((x) => !x.synced).length +
    bp.filter((x) => !x.synced).length
  );
}

export async function markAllSynced(patientIdMap = {}) {
  const [p, pr, bp] = await Promise.all([
    getPatients(),
    getPregnancies(),
    getBPRecords(),
  ]);
  
  const markPatients = (list) => list.map((x) => ({ 
    ...x, 
    synced: true, 
    backend_id: patientIdMap[x.id] || x.backend_id 
  }));
  const mark = (list) => list.map((x) => ({ ...x, synced: true }));

  await Promise.all([
    setList(KEYS.PATIENTS, markPatients(p)),
    setList(KEYS.PREGNANCIES, mark(pr)),
    setList(KEYS.BP, mark(bp)),
  ]);
}

// Filtered queries
export async function getPregnanciesForPatient(patientId) {
  const list = await getPregnancies();
  return list.filter((x) => x.patientId === patientId);
}

export async function getBPForPatient(patientId) {
  const list = await getBPRecords();
  return list.filter((x) => x.patientId === patientId);
}

export async function isHighRiskPatient(patientId) {
  const bp = await getBPForPatient(patientId);
  return bp.some((x) => x.highRisk);
}