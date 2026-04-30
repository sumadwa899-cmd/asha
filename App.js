import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import AddPatientScreen from './screens/AddPatientScreen';
import PregnancyFormScreen from './screens/PregnancyFormScreen';
import BPEntryScreen from './screens/BPEntryScreen';
import PatientListScreen from './screens/PatientListScreen';
import PatientDetailsScreen from './screens/PatientDetailsScreen';
import SmartEntryScreen from './screens/SmartEntryScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: '#0d6efd' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'ASHA Home' }} />
        <Stack.Screen name="AddPatient" component={AddPatientScreen} options={{ title: 'Add Patient' }} />
        <Stack.Screen name="Pregnancy" component={PregnancyFormScreen} options={{ title: 'Pregnancy Form' }} />
        <Stack.Screen name="BPEntry" component={BPEntryScreen} options={{ title: 'BP Entry' }} />
        <Stack.Screen name="PatientList" component={PatientListScreen} options={{ title: 'Patients' }} />
        <Stack.Screen name="PatientDetails" component={PatientDetailsScreen} options={{ title: 'Patient Details' }} />
        <Stack.Screen name="SmartEntry" component={SmartEntryScreen} options={{ title: 'AI Voice Entry' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}