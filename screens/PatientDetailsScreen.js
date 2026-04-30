import React, { useCallback, useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getPatients,
  getBPForPatient,
  getPregnanciesForPatient,
} from '../storage/storage';

export default function PatientDetailsScreen({ route }) {
  const { patientId } = route.params;
  const [patient, setPatient] = useState(null);
  const [bp, setBp] = useState([]);
  const [pregnancies, setPregnancies] = useState([]);

  const load = useCallback(async () => {
    const all = await getPatients();
    setPatient(all.find((p) => p.id === patientId) || null);
    setBp(await getBPForPatient(patientId));
    setPregnancies(await getPregnanciesForPatient(patientId));
  }, [patientId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (!patient) {
    return (
      <View style={styles.empty}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const highRisk = bp.some((b) => b.highRisk);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={[styles.card, highRisk && styles.cardRisk]}>
        <Text style={[styles.name, highRisk && styles.nameRisk]}>{patient.name}</Text>
        {highRisk ? <Text style={styles.riskTag}>⚠️ HIGH RISK PATIENT</Text> : null}
        <Text style={styles.line}>Age: {patient.age}</Text>
        <Text style={styles.line}>Phone: {patient.phone}</Text>
        <Text style={styles.line}>Address: {patient.address}</Text>
        {patient.aadhaar ? <Text style={styles.line}>Aadhaar: {patient.aadhaar}</Text> : null}
        <Text style={styles.meta}>
          {patient.synced ? '✓ Synced' : '• Pending sync'}
        </Text>
      </View>

      <Text style={styles.section}>BP Readings ({bp.length})</Text>
      {bp.length === 0 ? (
        <Text style={styles.muted}>No BP readings yet.</Text>
      ) : (
        bp.map((b) => (
          <View key={b.id} style={[styles.item, b.highRisk && styles.itemRisk]}>
            <Text style={styles.itemTitle}>
              {b.systolic}/{b.diastolic} mmHg
              {b.highRisk ? '  ⚠️' : ''}
            </Text>
            <Text style={styles.itemMeta}>{new Date(b.date).toDateString()}</Text>
          </View>
        ))
      )}

      <Text style={styles.section}>Pregnancy Records ({pregnancies.length})</Text>
      {pregnancies.length === 0 ? (
        <Text style={styles.muted}>No pregnancy records.</Text>
      ) : (
        pregnancies.map((p) => (
          <View key={p.id} style={styles.item}>
            <Text style={styles.itemTitle}>
              LMP: {new Date(p.lmp).toDateString()}
            </Text>
            <Text style={styles.itemMeta}>
              EDD: {new Date(p.edd).toDateString()} • Previous: {p.previousPregnancies}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 16 },
  cardRisk: { backgroundColor: '#ffe5e5', borderWidth: 1, borderColor: '#dc3545' },
  name: { fontSize: 22, fontWeight: '700', color: '#222' },
  nameRisk: { color: '#a40000' },
  riskTag: { color: '#dc3545', fontWeight: '700', marginTop: 4, marginBottom: 8 },
  line: { color: '#444', marginTop: 4 },
  meta: { color: '#888', marginTop: 8, fontSize: 12 },
  section: { fontSize: 16, fontWeight: '700', color: '#222', marginTop: 8, marginBottom: 8 },
  item: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 6 },
  itemRisk: { backgroundColor: '#ffe5e5', borderWidth: 1, borderColor: '#dc3545' },
  itemTitle: { fontSize: 15, fontWeight: '600', color: '#222' },
  itemMeta: { fontSize: 12, color: '#666', marginTop: 2 },
  muted: { color: '#888', marginBottom: 12 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});