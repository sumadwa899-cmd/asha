import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import { countUnsynced } from '../storage/storage';
import { syncAll } from '../services/api';

export default function HomeScreen({ navigation }) {
  const [unsynced, setUnsynced] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setUnsynced(await countUnsynced());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const onSync = async () => {
    setSyncing(true);
    try {
      const res = await syncAll();
      await refresh();
      Alert.alert('Sync complete', `${res.uploaded} record(s) synced successfully.`);
    } catch (e) {
      Alert.alert('Sync failed', e.message);
    } finally {
      setSyncing(false);
    }
  };

  const onPullRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onPullRefresh} />}
    >
      <Text style={styles.welcome}>Welcome ASHA Worker 👋</Text>
      <Text style={styles.sub}>
        {unsynced > 0
          ? `${unsynced} record(s) waiting to sync`
          : 'All records are synced'}
      </Text>

      <Card
        title="Add Patient"
        subtitle="Register a new patient"
        onPress={() => navigation.navigate('AddPatient')}
        color="#0d6efd"
      />
      <Card
        title="AI Voice Entry"
        subtitle="Speak to record patient vitals"
        onPress={() => navigation.navigate('SmartEntry')}
        color="#20c997"
      />
      <Card
        title="Pregnancy Form"
        subtitle="Record pregnancy details"
        onPress={() => navigation.navigate('Pregnancy')}
        color="#d63384"
      />
      <Card
        title="BP Entry"
        subtitle="Log blood pressure reading"
        onPress={() => navigation.navigate('BPEntry')}
        color="#fd7e14"
      />
      <Card
        title="View Patients"
        subtitle="Browse all registered patients"
        onPress={() => navigation.navigate('PatientList')}
        color="#198754"
      />
      <Card
        title="Sync Data"
        subtitle="Upload local records to server"
        onPress={onSync}
        color="#6f42c1"
        badge={unsynced > 0 ? String(unsynced) : null}
      />

      <View style={{ marginTop: 16 }}>
        <PrimaryButton
          title={syncing ? 'Syncing…' : 'Sync Now'}
          onPress={onSync}
          loading={syncing}
          color="#6f42c1"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  welcome: { fontSize: 22, fontWeight: '700', color: '#222' },
  sub: { color: '#666', marginBottom: 16, marginTop: 4 },
});