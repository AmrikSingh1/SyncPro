import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInput,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { Provider, setProviders } from '../../store/slices/bookingSlice';
import { supabase } from '../../services/supabase';

const BRAND_PRIMARY = '#6366F1';
const BRAND_DARK = '#4F46E5';
const BRAND_LIGHT = '#EEF2FF';
const TEXT_PRIMARY = '#0F172A';
const TEXT_SECONDARY = '#64748B';
const BORDER_COLOR = '#E2E8F0';
const BG = '#F8FAFC';
const WHITE = '#FFFFFF';
const ACCENT = '#EC4899';

const { width } = Dimensions.get('window');

export const HomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const providers = useAppSelector(state => state.bookings.providers);
  const user = useAppSelector(state => state.auth.user);
  const profile = useAppSelector(state => state.auth.profile);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchProviders = async () => {
      const { data, error } = await supabase.from('providers').select('*');
      if (data) {
        dispatch(setProviders(data));
      }
    };
    fetchProviders();
  }, [dispatch]);

  const filteredProviders = providers.filter(p => {
    return p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.specialty || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  const firstName = profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there';



  const renderProvider = ({ item, index }: { item: Provider; index: number }) => (
    <TouchableOpacity
      style={styles.providerCard}
      onPress={() => navigation.navigate('ProviderDetails', { providerId: item.id })}
      activeOpacity={0.85}
    >
      <Image
        source={{ uri: item.image_url }}
        style={styles.providerImage}
      />
      {/* Available badge */}
      {item.available !== false && (
        <View style={styles.availableBadge}>
          <View style={styles.availableDot} />
          <Text style={styles.availableText}>Available</Text>
        </View>
      )}

      <View style={styles.providerContent}>
        <View style={styles.providerTopRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.providerName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.providerCategory} numberOfLines={1}>{item.category}</Text>
            {item.specialty && (
              <Text style={styles.providerSpecialty} numberOfLines={1}>{item.specialty}</Text>
            )}
          </View>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={11} color="#F59E0B" />
            <Text style={styles.ratingText}>{(item.rating).toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.providerMeta}>
          {item.location && (
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={12} color={TEXT_SECONDARY} />
              <Text style={styles.metaText} numberOfLines={1}>{item.location}</Text>
            </View>
          )}
          {item.price_range && (
            <View style={styles.metaItem}>
              <Ionicons name="cash-outline" size={12} color={TEXT_SECONDARY} />
              <Text style={styles.metaText}>{item.price_range}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.bookNowBtn}
          onPress={() => navigation.navigate('ProviderDetails', { providerId: item.id })}
          activeOpacity={0.8}
        >
          <Text style={styles.bookNowText}>Book Now</Text>
          <Ionicons name="arrow-forward" size={13} color={WHITE} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day, {firstName} 👋</Text>
          <Text style={styles.subtitle}>Find & book top professionals</Text>
        </View>
        <Image source={require('../../../assets/logo1.png')} style={styles.headerLogo} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, searchFocused && styles.searchBarFocused]}>
          <Ionicons name="search-outline" size={18} color={searchFocused ? BRAND_PRIMARY : TEXT_SECONDARY} style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, specialty..."
            placeholderTextColor={TEXT_SECONDARY}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color={TEXT_SECONDARY} />
            </TouchableOpacity>
          )}
        </View>
      </View>



      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {filteredProviders.length} provider{filteredProviders.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {/* Provider List */}
      <FlatList
        data={filteredProviders}
        keyExtractor={item => item.id}
        renderItem={renderProvider}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color={TEXT_SECONDARY} style={{ opacity: 0.3 }} />
            <Text style={styles.emptyTitle}>No providers found</Text>
            <Text style={styles.emptySubtitle}>Try a different search or category</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  headerLogo: {
    width: 42,
    height: 42,
    borderRadius: 12,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WHITE,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1.5,
    borderColor: BORDER_COLOR,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  searchBarFocused: {
    borderColor: BRAND_PRIMARY,
    shadowColor: BRAND_PRIMARY,
    shadowOpacity: 0.12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: TEXT_PRIMARY,
    paddingVertical: 0,
  },

  resultsRow: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  resultsText: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  providerCard: {
    backgroundColor: WHITE,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  providerImage: {
    width: '100%',
    height: 160,
    backgroundColor: BRAND_LIGHT,
  },
  availableBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  availableDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: WHITE,
    marginRight: 5,
  },
  availableText: {
    fontSize: 11,
    fontWeight: '700',
    color: WHITE,
    letterSpacing: 0.3,
  },
  providerContent: {
    padding: 16,
  },
  providerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  providerName: {
    fontSize: 17,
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
  providerSpecialty: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 1,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  providerMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  metaText: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    flex: 1,
  },
  bookNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND_PRIMARY,
    borderRadius: 12,
    paddingVertical: 11,
    gap: 6,
    shadowColor: BRAND_PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bookNowText: {
    fontSize: 14,
    fontWeight: '700',
    color: WHITE,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    textAlign: 'center',
  },
});
