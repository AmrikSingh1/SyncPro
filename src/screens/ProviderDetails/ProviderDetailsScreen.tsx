import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { supabase } from '../../services/supabase';
import { addAppointment } from '../../store/slices/bookingSlice';
import { Calendar } from 'react-native-calendars';
import { format, addDays } from 'date-fns';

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

const { width } = Dimensions.get('window');

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30',
];

export const ProviderDetailsScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'ProviderDetails'>>();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const providerId = route.params.providerId;
  const providers = useAppSelector(state => state.bookings.providers);
  const user = useAppSelector(state => state.auth.user);

  const provider = providers.find(p => p.id === providerId);

  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [activeSection, setActiveSection] = useState<'about' | 'booking'>('about');

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('Select Slot', 'Please choose a date and time to continue.');
      return;
    }

    setIsBooking(true);
    const appointmentDate = new Date(`${selectedDate}T${selectedTime}:00`);

    try {
      if (user) {
        const { data, error } = await supabase
          .from('appointments')
          .insert({
            provider_id: providerId,
            user_id: user.id,
            appointment_date: appointmentDate.toISOString(),
            status: 'upcoming',
          })
          .select('*, provider:providers(*)')
          .single();

        if (error) {
          if (error.code === '23505') {
            Alert.alert('Slot Taken', 'This slot is already booked. Please choose another time.');
          } else {
            Alert.alert('Booking Error', error.message);
          }
          return;
        }
        if (data) dispatch(addAppointment(data));
      } else {
        // Mock booking for demo
        dispatch(addAppointment({
          id: `mock-${Date.now()}`,
          provider_id: providerId,
          user_id: 'mock',
          appointment_date: appointmentDate.toISOString(),
          status: 'upcoming',
          provider,
        }));
      }

      Alert.alert(
        'Booking Confirmed! 🎉',
        `Your appointment with ${provider?.name} is set for ${format(appointmentDate, 'MMM d, yyyy')} at ${selectedTime}.`,
        [{ text: 'View Appointments', onPress: () => navigation.goBack() }]
      );
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setIsBooking(false);
    }
  };

  if (!provider) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={BRAND_PRIMARY} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={true}>
        {/* Hero Image */}
        <View style={styles.heroImageContainer}>
          <Image
            source={{ uri: provider.image_url || 'https://i.pravatar.cc/300?img=1' }}
            style={styles.heroImage}
          />
          {/* Gradient overlay for text readability */}
          <View style={styles.heroOverlay} />
          {/* Available badge */}
          {provider.available !== false && (
            <View style={styles.availableBadge}>
              <View style={styles.availableDot} />
              <Text style={styles.availableText}>Available Today</Text>
            </View>
          )}
        </View>

        {/* Provider Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.providerName}>{provider.name}</Text>
              <Text style={styles.providerCategory}>{provider.category}</Text>
              {provider.specialty && (
                <Text style={styles.providerSpecialty}>{provider.specialty}</Text>
              )}
            </View>
            <View style={styles.ratingBlock}>
              <Ionicons name="star" size={16} color="#F59E0B" />
              <Text style={styles.ratingNumber}>{provider.rating.toFixed(1)}</Text>
              {provider.review_count && (
                <Text style={styles.reviewCount}>({provider.review_count})</Text>
              )}
            </View>
          </View>

          {/* Quick Info Row */}
          <View style={styles.quickInfoRow}>
            {provider.location && (
              <View style={styles.quickInfoChip}>
                <Ionicons name="location-outline" size={13} color={BRAND_PRIMARY} />
                <Text style={styles.quickInfoText}>{provider.location}</Text>
              </View>
            )}
            {provider.experience_years && (
              <View style={styles.quickInfoChip}>
                <Ionicons name="briefcase-outline" size={13} color={BRAND_PRIMARY} />
                <Text style={styles.quickInfoText}>{provider.experience_years}y exp</Text>
              </View>
            )}
            {provider.price_range && (
              <View style={styles.quickInfoChip}>
                <Ionicons name="cash-outline" size={13} color={BRAND_PRIMARY} />
                <Text style={styles.quickInfoText}>{provider.price_range}</Text>
              </View>
            )}
          </View>

          {/* Section Tabs */}
          <View style={styles.sectionTabs}>
            <TouchableOpacity
              style={[styles.sectionTab, activeSection === 'about' && styles.sectionTabActive]}
              onPress={() => setActiveSection('about')}
              activeOpacity={0.7}
            >
              <Text style={[styles.sectionTabText, activeSection === 'about' && styles.sectionTabTextActive]}>
                About
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sectionTab, activeSection === 'booking' && styles.sectionTabActive]}
              onPress={() => setActiveSection('booking')}
              activeOpacity={0.7}
            >
              <Text style={[styles.sectionTabText, activeSection === 'booking' && styles.sectionTabTextActive]}>
                Book Appointment
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About Section */}
        {activeSection === 'about' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{provider.description || 'No description provided.'}</Text>

            <View style={styles.statsGrid}>
              <View style={styles.statsGridItem}>
                <Text style={styles.statsGridNumber}>{provider.experience_years || '—'}</Text>
                <Text style={styles.statsGridLabel}>Years Exp.</Text>
              </View>
              <View style={styles.statsGridDivider} />
              <View style={styles.statsGridItem}>
                <Text style={styles.statsGridNumber}>{provider.rating.toFixed(1)}</Text>
                <Text style={styles.statsGridLabel}>Rating</Text>
              </View>
              <View style={styles.statsGridDivider} />
              <View style={styles.statsGridItem}>
                <Text style={styles.statsGridNumber}>{provider.review_count || '—'}</Text>
                <Text style={styles.statsGridLabel}>Reviews</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.bookNowBig}
              onPress={() => setActiveSection('booking')}
              activeOpacity={0.85}
            >
              <Text style={styles.bookNowBigText}>Book an Appointment</Text>
              <Ionicons name="arrow-forward" size={18} color={WHITE} />
            </TouchableOpacity>
          </View>
        )}

        {/* Booking Section */}
        {activeSection === 'booking' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Date</Text>
            <Calendar
              current={selectedDate}
              minDate={format(new Date(), 'yyyy-MM-dd')}
              onDayPress={day => {
                setSelectedDate(day.dateString);
                setSelectedTime(null);
              }}
              markedDates={{
                [selectedDate]: { selected: true, selectedColor: BRAND_PRIMARY },
              }}
              theme={{
                calendarBackground: WHITE,
                textSectionTitleColor: TEXT_SECONDARY,
                selectedDayBackgroundColor: BRAND_PRIMARY,
                selectedDayTextColor: WHITE,
                todayTextColor: BRAND_PRIMARY,
                dayTextColor: TEXT_PRIMARY,
                textDisabledColor: '#CBD5E1',
                arrowColor: BRAND_PRIMARY,
                monthTextColor: TEXT_PRIMARY,
                textMonthFontWeight: '700',
                textDayFontSize: 14,
                textMonthFontSize: 16,
              }}
              style={styles.calendar}
            />

            <Text style={styles.sectionTitle}>Select Time</Text>
            <View style={styles.timeGrid}>
              {TIME_SLOTS.map(time => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeSlot,
                    selectedTime === time && styles.timeSlotSelected,
                  ]}
                  onPress={() => setSelectedTime(time)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.timeSlotText,
                    selectedTime === time && styles.timeSlotTextSelected,
                  ]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Selected summary */}
            {selectedTime && (
              <View style={styles.summaryCard}>
                <Ionicons name="checkmark-circle" size={20} color={SUCCESS} />
                <Text style={styles.summaryText}>
                  {format(new Date(selectedDate), 'MMMM d, yyyy')} at {selectedTime}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.confirmBtn, isBooking && { opacity: 0.7 }]}
              onPress={handleBook}
              disabled={isBooking}
              activeOpacity={0.85}
            >
              {isBooking ? (
                <ActivityIndicator color={WHITE} />
              ) : (
                <>
                  <Ionicons name="calendar" size={18} color={WHITE} />
                  <Text style={styles.confirmBtnText}>Confirm Booking</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  heroImageContainer: {
    height: 280,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    backgroundColor: BRAND_LIGHT,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  availableBadge: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  availableDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: WHITE,
  },
  availableText: {
    fontSize: 12,
    fontWeight: '700',
    color: WHITE,
  },
  infoCard: {
    backgroundColor: WHITE,
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  providerName: {
    fontSize: 22,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    letterSpacing: -0.3,
  },
  providerCategory: {
    fontSize: 14,
    color: BRAND_PRIMARY,
    fontWeight: '700',
    marginTop: 3,
  },
  providerSpecialty: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  ratingBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  ratingNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: '#92400E',
  },
  reviewCount: {
    fontSize: 12,
    color: '#B45309',
  },
  quickInfoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  quickInfoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: BRAND_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  quickInfoText: {
    fontSize: 12,
    fontWeight: '600',
    color: BRAND_DARK,
  },
  sectionTabs: {
    flexDirection: 'row',
    backgroundColor: BG,
    borderRadius: 12,
    padding: 4,
  },
  sectionTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  sectionTabActive: {
    backgroundColor: WHITE,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: TEXT_SECONDARY,
  },
  sectionTabTextActive: {
    color: BRAND_PRIMARY,
    fontWeight: '700',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 15,
    color: TEXT_SECONDARY,
    lineHeight: 24,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: WHITE,
    borderRadius: 18,
    padding: 20,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statsGridItem: { alignItems: 'center' },
  statsGridNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: BRAND_PRIMARY,
    letterSpacing: -0.5,
  },
  statsGridLabel: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    fontWeight: '600',
    marginTop: 2,
  },
  statsGridDivider: {
    width: 1,
    height: 32,
    backgroundColor: BORDER_COLOR,
  },
  bookNowBig: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: BRAND_PRIMARY,
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: BRAND_PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  bookNowBigText: {
    fontSize: 16,
    fontWeight: '700',
    color: WHITE,
  },
  calendar: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  timeSlot: {
    width: (width - 64) / 4,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: WHITE,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: BORDER_COLOR,
  },
  timeSlotSelected: {
    backgroundColor: BRAND_PRIMARY,
    borderColor: BRAND_PRIMARY,
    shadowColor: BRAND_PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  timeSlotText: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT_SECONDARY,
  },
  timeSlotTextSelected: {
    color: WHITE,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: SUCCESS_SOFT,
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  summaryText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#065F46',
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: BRAND_PRIMARY,
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: BRAND_PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  confirmBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: WHITE,
  },
});
