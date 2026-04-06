import React, { useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { setAuth, setProfile } from '../store/slices/authSlice';
import { supabase } from '../services/supabase';

import { AuthScreen } from '../screens/Auth/AuthScreen';
import { HomeScreen } from '../screens/Home/HomeScreen';
import { MyAppointmentsScreen } from '../screens/MyAppointments/MyAppointmentsScreen';
import { ProfileScreen } from '../screens/Profile/ProfileScreen';
import { ProviderDetailsScreen } from '../screens/ProviderDetails/ProviderDetailsScreen';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  ProviderDetails: { providerId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Appointments: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const BRAND_PRIMARY = '#6366F1';
const TEXT_SECONDARY = '#94A3B8';
const WHITE = '#FFFFFF';
const BORDER = '#E2E8F0';
const BG = '#F8FAFC';

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Appointments') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }
          return (
            <View style={styles.tabIconContainer}>
              {focused && <View style={styles.tabIconBg} />}
              <Ionicons name={iconName} size={focused ? 22 : 22} color={color} />
            </View>
          );
        },
        tabBarActiveTintColor: BRAND_PRIMARY,
        tabBarInactiveTintColor: TEXT_SECONDARY,
        tabBarStyle: {
          backgroundColor: WHITE,
          borderTopColor: BORDER,
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 20,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Providers' }}
      />
      <Tab.Screen
        name="Appointments"
        component={MyAppointmentsScreen}
        options={{ title: 'Appointments' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export const RootNavigator = () => {
  const session = useAppSelector(state => state.auth.session);
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      dispatch(setAuth({ session, user: session?.user || null }));

      // Load profile if user is logged in
      if (session?.user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileData) {
          dispatch(setProfile({
            id: profileData.id,
            full_name: profileData.full_name || session.user.user_metadata?.full_name || null,
            phone: profileData.phone || null,
            avatar_url: profileData.avatar_url || null,
            email: profileData.email || session.user.email || null,
          }));
        }
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      dispatch(setAuth({ session, user: session?.user || null }));

      if (session?.user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileData) {
          dispatch(setProfile({
            id: profileData.id,
            full_name: profileData.full_name || session.user.user_metadata?.full_name || null,
            phone: profileData.phone || null,
            avatar_url: profileData.avatar_url || null,
            email: profileData.email || session.user.email || null,
          }));
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!session ? (
        <Stack.Screen name="Auth" component={AuthScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen
            name="ProviderDetails"
            component={ProviderDetailsScreen}
            options={{
              headerShown: true,
              title: 'Provider Details',
              headerStyle: { backgroundColor: WHITE },
              headerTintColor: BRAND_PRIMARY,
              headerTitleStyle: { fontWeight: '700', color: '#0F172A' },
              headerShadowVisible: false,
              headerBackTitle: 'Back',
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 32,
    position: 'relative',
  },
  tabIconBg: {
    position: 'absolute',
    width: 40,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
  },
});
