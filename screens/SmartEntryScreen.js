import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Audio } from 'expo-av';
import { uploadVoiceNote } from '../services/api';
import { addBP, getPatients } from '../storage/storage';
import PrimaryButton from '../components/PrimaryButton';

export default function SmartEntryScreen({ navigation }) {
  const [recording, setRecording] = useState();
  const [isRecording, setIsRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  async function startRecording() {
    if (!patientId) {
      Alert.alert('Select Patient', 'Please select a patient first.');
      return;
    }
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status === 'granted') {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(recording);
        setIsRecording(true);
      } else {
        Alert.alert('Permission Denied', 'Please grant microphone access.');
      }
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  }

  async function stopRecording() {
    setIsRecording(false);
    setProcessing(true);
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(undefined);
      
      // Upload to backend AI pipeline
      const extractedData = await uploadVoiceNote(uri);
      setResult(extractedData);
      
      // Auto-save the BP reading if data exists
      if (extractedData.systolic_bp && extractedData.diastolic_bp) {
        const s = extractedData.systolic_bp;
        const d = extractedData.diastolic_bp;
        const highRisk = s > 140 || d > 90;
        
        await addBP({
          patientId,
          systolic: s,
          diastolic: d,
          date: new Date().toISOString(),
          highRisk,
          notes: extractedData.notes
        });

        if (highRisk) {
          Alert.alert('⚠️ High Risk Detected', `Auto-saved BP: ${s}/${d}. Please advise medical attention.`);
        } else {
          Alert.alert('Success', `Auto-saved BP: ${s}/${d}`);
        }
      } else {
        Alert.alert('No Vitals Found', 'The AI could not detect BP readings in that audio.');
      }

    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to process audio');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <Text style={styles.title}>AI Voice Assistant</Text>
      <Text style={styles.subtitle}>Select a patient and describe their vitals.</Text>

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

      <View style={styles.micContainer}>
        {processing ? (
          <View style={styles.processingWrap}>
            <ActivityIndicator size="large" color="#0d6efd" />
            <Text style={styles.processingText}>AI is analyzing your voice...</Text>
          </View>
        ) : (
          <TouchableOpacity 
            style={[styles.micButton, isRecording && styles.micButtonRecording]}
            onPress={isRecording ? stopRecording : startRecording}
          >
            <Text style={styles.micIcon}>{isRecording ? '⏹' : '🎤'}</Text>
          </TouchableOpacity>
        )}
        
        {!processing && (
          <Text style={styles.micHelp}>
            {isRecording ? "Tap to stop recording" : "Tap to record"}
          </Text>
        )}
      </View>

      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Extracted Data:</Text>
          <Text>BP: {result.systolic_bp || '?'} / {result.diastolic_bp || '?'}</Text>
          <Text>Bleeding: {result.bleeding ? 'Yes' : 'No'}</Text>
          <Text>Fetal Movement: {result.fetal_movement || 'Unknown'}</Text>
          <Text>Hemoglobin: {result.hemoglobin || 'Unknown'}</Text>
          <Text>Notes: {result.notes || 'None'}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 8, color: '#222' },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 24 },
  label: { fontSize: 14, color: '#444', marginBottom: 8, fontWeight: '500' },
  pickerWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 32 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fff',
    borderRadius: 20, borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8,
  },
  chipActive: { backgroundColor: '#0d6efd', borderColor: '#0d6efd' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  micContainer: { alignItems: 'center', marginVertical: 32 },
  micButton: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: '#0d6efd',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#0d6efd', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  micButtonRecording: { backgroundColor: '#dc3545', shadowColor: '#dc3545' },
  micIcon: { fontSize: 40, color: '#fff' },
  micHelp: { marginTop: 16, color: '#666', fontSize: 14 },
  processingWrap: { alignItems: 'center', justifyContent: 'center', height: 100 },
  processingText: { marginTop: 12, color: '#0d6efd', fontWeight: '500' },
  resultCard: {
    backgroundColor: '#fff', padding: 16, borderRadius: 12,
    borderWidth: 1, borderColor: '#eee', marginTop: 16
  },
  resultTitle: { fontWeight: '700', marginBottom: 8, color: '#222' }
});
