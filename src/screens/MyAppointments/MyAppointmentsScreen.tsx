import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, isPast, isFuture } from 'date-fns';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { supabase } from '../../services/supabase';
import { setAppointments, Appointment, updateAppointment } from '../../store/slices/bookingSlice';

const BRAND_PRIMARY = '#6366F1';
const BRAND_DARK = '#4F46E5';
const BRAND_LIGHT = '#EEF2FF';
const TEXT_PRIMARY = '#0F172A';
const TEXT_SECONDARY = '#64748B';
const BORDER_COLOR = '#E2E8F0';
const BG = '#F8FAFC';
const WHITE = '#FFFFFF';
const SUCCESS = '#10B981';
const SUCCESS_SOFT = '#ECFDF5';
const ERROR = '#EF4444';
const ERROR_SOFT = '#FEF2F2';
const NEUTRAL = '#64748B';
const NEUTRAL_SOFT = '#F1F5F9';

type TabType = 'upcoming' | 'past' | 'cancelled';

const TAB_CONFIG: { id: TabType; label: string; icon: string; color: string; softColor: string }[] = [
  { id: 'upcoming', label: 'Upcoming', icon: 'calendar', color: BRAND_PRIMARY, softColor: BRAND_LIGHT },
  { id: 'past', label: 'Past', icon: 'checkmark-circle', color: NEUTRAL, softColor: NEUTRAL_SOFT },
  { id: 'cancelled', label: 'Cancelled', icon: 'close-circle', color: ERROR, softColor: ERROR_SOFT },
];

export const MyAppointmentsScreen = () => {
  const dispatch = useAppDispatch();
  const appointments = useAppSelector(state => state.bookings.appointments);
  const user = useAppSelector(state => state.auth.user);

  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  const underlineX = useRef(new Animated.Value(0)).current;
  const tabWidth = 110;

  const fetchAppointments = async () => {
    if (!user) {
      dispatch(setAppointments([]));
      return;
    }
    setRefreshing(true);
    const { data, error } = await supabase
      .from('appointments')
      .select('*, provider:providers(*)')
      .eq('user_id', user.id)
      .order('appointment_date', { ascending: true });

    if (data && data.length > 0) {
      dispatch(setAppointments(data));
    } else {
      dispatch(setAppointments([]));
    }
    setRefreshing(false);
  };

  useEffect(() => {
    fetchAppointments();

    if (!user) return;
    const subscription = supabase
      .channel('appointments_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments', filter: `user_id=eq.${user.id}` }, () => {
        fetchAppointments();
      })
      .subscribe();

    return () => { supabase.removeChannel(subscription); };
  }, [user]);

  const switchTab = (tab: TabType, idx: number) => {
    setActiveTab(tab);
    Animated.spring(underlineX, {
      toValue: idx * tabWidth,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  };

  const handleCancel = async (id: string) => {
    Alert.alert('Cancel Appointment', 'Are you sure you want to cancel this booking?', [
      { text: 'Keep It', style: 'cancel' },
      {
        text: 'Cancel Booking',
        style: 'destructive',
        onPress: async () => {
          if (user) {
            const { error } = await supabase
              .from('appointments')
              .update({ status: 'cancelled' })
              .eq('id', id);
            if (error) Alert.alert('Error', error.message);
            else fetchAppointments();
          } else {
            dispatch(updateAppointment({ id, status: 'cancelled' }));
          }
        },
      },
    ]);
  };

  const filtered = appointments.filter(a => a.status === activeTab);

  const getTabCount = (tab: TabType) =>
    appointments.filter(a => a.status === tab).length;

  const renderItem = ({ item }: { item: Appointment }) => {
    const date = new Date(item.appointment_date);
    const tabConf = TAB_CONFIG.find(t => t.id === item.status)!;

    return (
      <View style={styles.appointmentCard}>
        {/* Provider avatar + info */}
        <View style={styles.cardHeader}>
          <Image
            source={{ uri: item.provider?.image_url || 'https://i.pravatar.cc/150?img=1' }}
            style={styles.providerAvatar}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.providerName}>{item.provider?.name || 'Unknown Provider'}</Text>
            <Text style={styles.providerCategory}>{item.provider?.category || ''}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: tabConf.softColor }]}>
            <Ionicons name={tabConf.icon as any} size={12} color={tabConf.color} />
            <Text style={[styles.statusText, { color: tabConf.color }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Date/time info */}
        <View style={styles.dateRow}>
          <View style={styles.datePill}>
            <Ionicons name="calendar-outline" size={14} color={BRAND_PRIMARY} />
            <Text style={styles.datePillText}>{format(date, 'EEE, MMM d, yyyy')}</Text>
          </View>
          <View style={styles.datePill}>
            <Ionicons name="time-outline" size={14} color={BRAND_PRIMARY} />
            <Text style={styles.datePillText}>{format(date, 'h:mm a')}</Text>
          </View>
        </View>

        {/* Cancel button for upcoming */}
        {item.status === 'upcoming' && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => handleCancel(item.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="close-outline" size={16} color={ERROR} />
            <Text style={styles.cancelBtnText}>Cancel Appointment</Text>
          </TouchableOpacity>
        )}

        {/* Rebook hint for past/cancelled */}
        {(item.status === 'past' || item.status === 'cancelled') && (
          <View style={styles.rebookHint}>
            <Ionicons name="refresh-outline" size={14} color={TEXT_SECONDARY} />
            <Text style={styles.rebookText}>Tap to rebook this provider</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Appointments</Text>
        <Text style={styles.headerSubtitle}>Manage your bookings</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        {TAB_CONFIG.map(t => (
          <View key={t.id} style={[styles.statBox, { backgroundColor: t.softColor }]}>
            <Text style={[styles.statNumber, { color: t.color }]}>{getTabCount(t.id)}</Text>
            <Text style={[styles.statLabel, { color: t.color }]}>{t.label}</Text>
          </View>
        ))}
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <Animated.View
          style={[
            styles.tabUnderline,
            { transform: [{ translateX: underlineX }], width: tabWidth - 16 },
          ]}
        />
        {TAB_CONFIG.map((tab, idx) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, { width: tabWidth }]}
            onPress={() => switchTab(tab.id, idx)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={tab.icon as any}
              size={16}
              color={activeTab === tab.id ? tab.color : TEXT_SECONDARY}
            />
            <Text style={[styles.tabLabel, activeTab === tab.id && { color: tab.color, fontWeight: '700' }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchAppointments} tintColor={BRAND_PRIMARY} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name={activeTab === 'upcoming' ? 'calendar-outline' : activeTab === 'past' ? 'checkmark-done-outline' : 'close-circle-outline'}
              size={72}
              color={TEXT_SECONDARY}
              style={{ opacity: 0.25 }}
            />
            <Text style={styles.emptyTitle}>No {activeTab} appointments</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'upcoming'
                ? 'Book an appointment from the Providers tab.'
                : activeTab === 'past'
                  ? 'Your completed appointments will appear here.'
                  : 'Cancelled bookings will appear here.'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: WHITE,
    borderRadius: 14,
    padding: 6,
    marginBottom: 16,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tabUnderline: {
    position: 'absolute',
    height: '100%',
    top: 6,
    left: 6,
    backgroundColor: BRAND_LIGHT,
    borderRadius: 10,
    pointerEvents: 'none',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: TEXT_SECONDARY,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  appointmentCard: {
    backgroundColor: WHITE,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  providerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: BRAND_LIGHT,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    letterSpacing: -0.2,
  },
  providerCategory: {
    fontSize: 13,
    color: BRAND_PRIMARY,
    fontWeight: '600',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: BORDER_COLOR,
    marginVertical: 14,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BRAND_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  datePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND_DARK,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: ERROR,
    borderRadius: 12,
    paddingVertical: 10,
    backgroundColor: ERROR_SOFT,
  },
  cancelBtnText: {
    color: ERROR,
    fontSize: 14,
    fontWeight: '600',
  },
  rebookHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  rebookText: {
    fontSize: 13,
    color: TEXT_SECONDARY,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
});
