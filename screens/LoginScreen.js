import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import LabeledInput from '../components/LabeledInput';
import PrimaryButton from '../components/PrimaryButton';
import { login } from '../services/api';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!phone || !pin) {
      Alert.alert('Missing info', 'Please enter your phone number and PIN.');
      return;
    }
    setLoading(true);
    try {
      await login(phone, pin);
      navigation.replace('Home');
    } catch (e) {
      Alert.alert('Login failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.logo}>🏥</Text>
        <Text style={styles.title}>ASHA Worker App</Text>
        <Text style={styles.subtitle}>Offline-first community health</Text>

        <LabeledInput
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoCapitalize="none"
          placeholder="e.g. 9876543210"
        />
        <LabeledInput
          label="PIN"
          value={pin}
          onChangeText={setPin}
          secureTextEntry
          keyboardType="numeric"
          placeholder="••••"
        />
        <PrimaryButton title="Login" onPress={onSubmit} loading={loading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  inner: { flex: 1, padding: 24, justifyContent: 'center' },
  logo: { fontSize: 56, textAlign: 'center' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginTop: 8, color: '#222' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 24 },
});