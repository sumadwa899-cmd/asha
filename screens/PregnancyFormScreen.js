import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import LabeledInput from '../components/LabeledInput';
import PrimaryButton from '../components/PrimaryButton';
import { addPregnancy, getPatients } from '../storage/storage';

export default function PregnancyFormScreen({ navigation }) {
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState(null);
  const [lmp, setLmp] = useState(''); // YYYY-MM-DD
  const [edd, setEdd] = useState('');
  const [previous, setPrevious] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  // Auto-calc EDD = LMP + 280 days when LMP looks valid
  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(lmp)) {
      const d = new Date(lmp);
      if (!isNaN(d.getTime())) {
        d.setDate(d.getDate() + 280);
        setEdd(d.toISOString().slice(0, 10));
      }
    }
  }, [lmp]);

  const validate = () => {
    const e = {};
    if (!patientId) e.patient = 'Select a patient';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lmp)) e.lmp = 'Use format YYYY-MM-DD';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(edd)) e.edd = 'Use format YYYY-MM-DD';
    if (previous === '' || isNaN(Number(previous))) e.previous = 'Enter a number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await addPregnancy({
        patientId,
        lmp: new Date(lmp).toISOString(),
        edd: new Date(edd).toISOString(),
        previousPregnancies: Number(previous),
      });
      Alert.alert('Saved', 'Pregnancy record saved locally.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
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

      <LabeledInput
        label="Last Menstrual Period (LMP)"
        required
        placeholder="YYYY-MM-DD"
        value={lmp}
        onChangeText={setLmp}
        error={errors.lmp}
      />
      <LabeledInput
        label="Expected Delivery Date (EDD)"
        required
        placeholder="YYYY-MM-DD"
        value={edd}
        onChangeText={setEdd}
        error={errors.edd}
      />
      <LabeledInput
        label="Previous pregnancies"
        required
        keyboardType="numeric"
        value={previous}
        onChangeText={setPrevious}
        error={errors.previous}
      />
      <PrimaryButton title="Save Pregnancy Record" onPress={onSave} loading={saving} color="#d63384" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  label: { fontSize: 14, color: '#444', marginBottom: 6, fontWeight: '500' },
  pickerWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: { backgroundColor: '#d63384', borderColor: '#d63384' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  error: { color: '#dc3545', fontSize: 12, marginBottom: 8 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { color: '#666', marginBottom: 16, textAlign: 'center' },
});