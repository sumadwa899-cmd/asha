import React, { useState } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import LabeledInput from '../components/LabeledInput';
import PrimaryButton from '../components/PrimaryButton';
import { addPatient } from '../storage/storage';

export default function AddPatientScreen({ navigation }) {
  const [form, setForm] = useState({
    name: '',
    age: '',
    phone: '',
    address: '',
    aadhaar: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.age || isNaN(Number(form.age))) e.age = 'Valid age required';
    if (!form.phone.trim() || form.phone.length < 7) e.phone = 'Valid phone required';
    if (!form.address.trim()) e.address = 'Address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await addPatient({
        name: form.name.trim(),
        age: Number(form.age),
        phone: form.phone.trim(),
        address: form.address.trim(),
        aadhaar: form.aadhaar.trim() || null,
      });
      Alert.alert('Saved', 'Patient saved locally.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <LabeledInput label="Name" required value={form.name} onChangeText={set('name')} error={errors.name} />
      <LabeledInput label="Age" required value={form.age} onChangeText={set('age')} keyboardType="numeric" error={errors.age} />
      <LabeledInput label="Phone Number" required value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={errors.phone} />
      <LabeledInput label="Address" required value={form.address} onChangeText={set('address')} multiline error={errors.address} />
      <LabeledInput label="Aadhaar ID (optional)" value={form.aadhaar} onChangeText={set('aadhaar')} keyboardType="numeric" />
      <PrimaryButton title="Save Patient" onPress={onSave} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
});