import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import LabeledInput from '../components/LabeledInput';
import PrimaryButton from '../components/PrimaryButton';
import { addBP, getPatients } from '../storage/storage';

export default function BPEntryScreen({ navigation }) {
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState(null);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const validate = () => {
    const e = {};
    if (!patientId) e.patient = 'Select a patient';
    const s = Number(systolic);
    const d = Number(diastolic);
    if (!s || s < 50 || s > 260) e.systolic = 'Enter valid systolic (50-260)';
    if (!d || d < 30 || d > 200) e.diastolic = 'Enter valid diastolic (30-200)';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) e.date = 'Use format YYYY-MM-DD';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSave = async () => {
    if (!validate()) return;
    const s = Number(systolic);
    const d = Number(diastolic);
    const highRisk = s > 140 || d > 90;

    setSaving(true);
    try {
      await addBP({
        patientId,
        systolic: s,
        diastolic: d,
        date: new Date(date).toISOString(),
        highRisk,
      });

      if (highRisk) {
        Alert.alert(
          '⚠️ High Risk Alert',
          `BP ${s}/${d} is above safe range (140/90). Please advise immediate medical attention.`,
          [{ text: 'Acknowledge', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Saved', 'BP reading saved locally.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (patients.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No patients yet. Add a patient first.</Text>
        <PrimaryButton title="Add Patient" onPress={() => navigation.navigate('AddPatient')} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Select Patient *</Text>
      <View style={styles.pickerWrap}>
        {patients.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.chip, patientId === p.id && styles.chipActive]}
            onPress={() => setPatientId(p.id)}
          >
            <Text style={[styles.chipText, patientId === p.id && styles.chipTextActive]}>
              {p.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {errors.patient ? <Text style={styles.error}>{errors.patient}</Text> : null}

      <LabeledInput label="Systolic BP" required keyboardType="numeric" value={systolic} onChangeText={setSystolic} error={errors.systolic} />
      <LabeledInput label="Diastolic BP" required keyboardType="numeric" value={diastolic} onChangeText={setDiastolic} error={errors.diastolic} />
      <LabeledInput label="Date" required placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} error={errors.date} />
      <PrimaryButton title="Save BP Reading" onPress={onSave} loading={saving} color="#fd7e14" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  label: { fontSize: 14, color: '#444', marginBottom: 6, fontWeight: '500' },
  pickerWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fff',
    borderRadius: 20, borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8,
  },
  chipActive: { backgroundColor: '#fd7e14', borderColor: '#fd7e14' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  error: { color: '#dc3545', fontSize: 12, marginBottom: 8 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { color: '#666', marginBottom: 16, textAlign: 'center' },
});