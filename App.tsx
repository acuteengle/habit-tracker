import 'react-native-gesture-handler';

import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform } from 'react-native';
import { useFonts } from 'expo-font';
import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { enableScreens } from 'react-native-screens';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HabitProvider } from './src/state/HabitContext';
import DailyScreen from './src/screens/DailyScreen';
import ManageScreen from './src/screens/ManageScreen';
import { appTheme } from './src/theme';

enableScreens();

const Tab = createBottomTabNavigator();

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <HabitProvider>
        <NavigationContainer
          theme={{
            ...DefaultTheme,
            colors: {
              ...DefaultTheme.colors,
              background: appTheme.colors.background,
            },
          }}
        >
          <StatusBar
            style="light"
            backgroundColor={appTheme.colors.background}
          />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarStyle: {
                backgroundColor: appTheme.colors.primary,
                borderTopColor: appTheme.colors.primary,
                height: 62,
              },
              tabBarActiveTintColor: appTheme.colors.accent,
              tabBarInactiveTintColor: appTheme.colors.tabInactive,
              tabBarIcon: ({ color, size, focused }) => {
                let iconName: keyof typeof MaterialCommunityIcons.glyphMap =
                  'circle';

                if (route.name === 'Daily') iconName = 'calendar-check';
                if (route.name === 'Manage') iconName = 'pencil';

                return (
                  <MaterialCommunityIcons
                    name={iconName}
                    size={size}
                    color={color}
                    style={{ marginTop: 6 }}
                  />
                );
              },
            })}
          >
            <Tab.Screen name="Daily" component={DailyScreen} />
            <Tab.Screen name="Manage" component={ManageScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </HabitProvider>
    </SafeAreaProvider>
  );
}
