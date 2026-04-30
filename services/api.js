import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { KEYS } from '../models';
import { getPatients, getPregnancies, getBPRecords, markAllSynced } from '../storage/storage';

// Use localhost for Web, and network IP for physical devices
export const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:5000/api'
  : 'http://10.53.93.85:5000/api';

async function getToken() {
  const userStr = await AsyncStorage.getItem(KEYS.USER);
  if (!userStr) return null;
  return JSON.parse(userStr).token;
}

export async function login(phone, pin) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, pin })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Login failed');
  
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(data));
  return data.worker;
}

export async function syncAll() {
  const token = await getToken();
  if (!token) throw new Error("Not logged in");
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  const allPatients = await getPatients();
  const unsyncedPatients = allPatients.filter(p => !p.synced);
  let patientIdMap = {}; 
  let syncedCount = 0;

  for (const p of unsyncedPatients) {
    try {
      const res = await fetch(`${BASE_URL}/patients`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: p.name,
          age: p.age || 25,
          gender: 'Female',
          address: p.address || 'Unknown',
          pregnancy_week: null,
          conditions: null
        })
      });
      const data = await res.json();
      if (res.ok) {
        patientIdMap[p.id] = data.id;
        syncedCount++;
      }
    } catch(e) { console.error("Patient sync error", e); }
  }

  const allBP = await getBPRecords();
  const unsyncedVisits = [];
  
  for (const bp of allBP.filter(b => !b.synced)) {
    const pRecord = allPatients.find(x => x.id === bp.patientId);
    const backendId = patientIdMap[bp.patientId] || (pRecord && pRecord.backend_id);
    
    if (backendId) {
      unsyncedVisits.push({
        offline_uuid: bp.id,
        patient_id: backendId,
        visit_type: 'General',
        systolic_bp: bp.systolic,
        diastolic_bp: bp.diastolic,
        recorded_at: bp.createdAt
      });
    }
  }

  if (unsyncedVisits.length > 0) {
    try {
      const res = await fetch(`${BASE_URL}/sync`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ visits: unsyncedVisits })
      });
      if (res.ok) {
        syncedCount += unsyncedVisits.length;
      }
    } catch(e) { console.error("Visit sync error", e); }
  }

  await markAllSynced(patientIdMap);
  return { uploaded: syncedCount };
}

export async function uploadVoiceNote(uri) {
  const token = await getToken();
  if (!token) throw new Error("Not logged in");

  const formData = new FormData();
  
  if (Platform.OS === 'web') {
    // On web, fetch the blob first
    const audioRes = await fetch(uri);
    const blob = await audioRes.blob();
    formData.append('audio', blob, 'voicenote.webm');
  } else {
    // On mobile, use React Native's file format
    const fileUri = uri.startsWith('file://') ? uri : `file://${uri}`;
    formData.append('audio', {
      uri: fileUri,
      name: 'voicenote.m4a',
      type: 'audio/m4a',
    });
  }

  try {
    const res = await fetch(`${BASE_URL}/voice/process`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Do not set Content-Type, fetch sets it automatically with the correct boundary
      },
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error processing voice note');
    
    return data.extracted_data;
  } catch (error) {
    console.error("Upload Voice Error:", error);
    throw new Error(error.message || "Failed to connect to backend");
  }
}