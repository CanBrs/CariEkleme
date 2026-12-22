import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { openDatabase } from './src/database/db';
import { renkler } from './src/theme';
import type {
  CarilerStackParamList,
  HareketlerStackParamList,
  RootTabParamList,
} from './src/types';

import DashboardScreen from './src/screens/DashboardScreen';
import CariListesiScreen from './src/screens/CariListesiScreen';
import CariDetayScreen from './src/screens/CariDetayScreen';
import HareketlerScreen from './src/screens/HareketlerScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();
const CarilerStackNavi = createNativeStackNavigator<CarilerStackParamList>();
const HareketlerStackNavi = createNativeStackNavigator<HareketlerStackParamList>();

function CarilerStack() {
  return (
    <CarilerStackNavi.Navigator>
      <CarilerStackNavi.Screen
        name="CariListesi"
        component={CariListesiScreen}
        options={{ title: 'Cariler' }}
      />
      <CarilerStackNavi.Screen
        name="CariDetay"
        component={CariDetayScreen}
        options={{ title: 'Cari Detayı' }}
      />
    </CarilerStackNavi.Navigator>
  );
}

function HareketlerStack() {
  return (
    <HareketlerStackNavi.Navigator>
      <HareketlerStackNavi.Screen
        name="HareketListesi"
        component={HareketlerScreen}
        options={{ title: 'Tüm Hareketler' }}
      />
    </HareketlerStackNavi.Navigator>
  );
}

const sekmeIkonlari = {
  Ozet: 'stats-chart',
  Cariler: 'people',
  Hareketler: 'swap-horizontal',
} as const;

export default function App() {
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    openDatabase()
      .then(() => setHazir(true))
      .catch((err) => console.error('Veritabani hatasi:', err));
  }, []);

  if (!hazir) {
    return (
      <View style={[stil.kapsayici, stil.yukleniyor]}>
        <ActivityIndicator size="large" color={renkler.birincil} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: renkler.birincil,
            tabBarInactiveTintColor: renkler.ikincilMetin,
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name={sekmeIkonlari[route.name]}
                size={size}
                color={color}
              />
            ),
          })}
        >
          <Tab.Screen name="Ozet" component={DashboardScreen} options={{ title: 'Özet' }} />
          <Tab.Screen name="Cariler" component={CarilerStack} options={{ title: 'Cariler' }} />
          <Tab.Screen
            name="Hareketler"
            component={HareketlerStack}
            options={{ title: 'Hareketler' }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const stil = StyleSheet.create({
  kapsayici: { flex: 1, backgroundColor: renkler.arkaPlan },
  yukleniyor: { justifyContent: 'center', alignItems: 'center' },
});
