import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPatients, getBPRecords } from '../storage/storage';

export default function PatientListScreen({ navigation }) {
  const [patients, setPatients] = useState([]);
  const [highRiskIds, setHighRiskIds] = useState(new Set());

  const load = useCallback(async () => {
    const [pts, bp] = await Promise.all([getPatients(), getBPRecords()]);
    setPatients(pts);
    const ids = new Set(bp.filter((b) => b.highRisk).map((b) => b.patientId));
    setHighRiskIds(ids);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (patients.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No patients registered yet.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
      data={patients}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const risky = highRiskIds.has(item.id);
        return (
          <TouchableOpacity
            style={[styles.row, risky && styles.rowRisky]}
            onPress={() => navigation.navigate('PatientDetails', { patientId: item.id })}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, risky && styles.nameRisky]}>{item.name}</Text>
              <Text style={styles.meta}>
                Age {item.age} • {item.phone}
              </Text>
            </View>
            {risky ? <Text style={styles.tag}>HIGH RISK</Text> : null}
            {!item.synced ? <Text style={styles.unsynced}>•</Text> : null}
          </TouchableOpacity>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 1,
  },
  rowRisky: { backgroundColor: '#ffe5e5', borderWidth: 1, borderColor: '#dc3545' },
  name: { fontSize: 16, fontWeight: '600', color: '#222' },
  nameRisky: { color: '#a40000' },
  meta: { fontSize: 13, color: '#666', marginTop: 2 },
  tag: {
    backgroundColor: '#dc3545',
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  unsynced: { color: '#fd7e14', fontSize: 28, marginLeft: 8 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { color: '#666' },
});