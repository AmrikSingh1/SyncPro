import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Image,
  ScrollView,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { supabase } from '../../services/supabase';
import { logout, setProfile, updateProfile, UserProfile } from '../../store/slices/authSlice';

const BRAND_PRIMARY = '#6366F1';
const BRAND_DARK = '#4F46E5';
const BRAND_LIGHT = '#EEF2FF';
const TEXT_PRIMARY = '#0F172A';
const TEXT_SECONDARY = '#64748B';
const BORDER_COLOR = '#E2E8F0';
const BG = '#F8FAFC';
const WHITE = '#FFFFFF';
const ERROR = '#EF4444';
const ERROR_SOFT = '#FEF2F2';
const SUCCESS = '#10B981';

export const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const profile = useAppSelector(state => state.auth.profile);
  const appointments = useAppSelector(state => state.bookings.appointments);

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Load profile from Supabase
  useEffect(() => {
    if (!user) return;
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (data) {
      dispatch(setProfile({
        id: data.id,
        full_name: data.full_name,
        phone: data.phone,
        avatar_url: data.avatar_url,
        email: data.email || user.email || null,
      }));
    } else if (error?.code === 'PGRST116') {
      // Profile doesn't exist yet — create it
      const newProfile: UserProfile = {
        id: user.id,
        full_name: user.user_metadata?.full_name || null,
        phone: null,
        avatar_url: null,
        email: user.email || null,
      };
      await supabase.from('profiles').upsert(newProfile);
      dispatch(setProfile(newProfile));
    }
  };

  const openEditModal = () => {
    setEditFullName(profile?.full_name || '');
    setEditPhone(profile?.phone || '');
    setIsEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const updates = {
        full_name: editFullName.trim(),
        phone: editPhone.trim(),
      };

      if (user) {
        const { error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id);
        if (error) throw error;
      }

      dispatch(updateProfile(updates));
      setIsEditModalVisible(false);
      Alert.alert('Success ✓', 'Your profile has been updated.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setIsUploadingAvatar(true);
      try {
        const asset = result.assets[0];
        const fileExt = asset.uri.split('.').pop() || 'jpg';
        const fileName = `${user?.id || 'user'}-avatar.${fileExt}`;
        const filePath = `avatars/${fileName}`;

        const formData = new FormData();
        formData.append('file', {
          uri: asset.uri,
          name: fileName,
          type: `image/${fileExt}`,
        } as any);

        let publicUrl = asset.uri; // fallback to local URI

        if (user) {
          const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, formData, { upsert: true });

          if (!uploadError) {
            const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
            publicUrl = urlData.publicUrl;
          }

          await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);
        }

        dispatch(updateProfile({ avatar_url: publicUrl }));
      } catch (error: any) {
        Alert.alert('Upload Failed', error.message || 'Could not upload photo.');
      } finally {
        setIsUploadingAvatar(false);
      }
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          dispatch(logout());
        },
      },
    ]);
  };

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    }
    return (user?.email || 'U').charAt(0).toUpperCase();
  };

  const upcomingCount = appointments.filter(a => a.status === 'upcoming').length;
  const pastCount = appointments.filter(a => a.status === 'past').length;

  const menuItems = [
    { icon: 'person-outline', label: 'Edit Profile', action: openEditModal, color: BRAND_PRIMARY },
    { icon: 'notifications-outline', label: 'Notifications', action: () => Alert.alert('Coming Soon', 'Notification settings coming soon.'), color: BRAND_PRIMARY },
    { icon: 'shield-checkmark-outline', label: 'Privacy & Security', action: () => Alert.alert('Coming Soon', 'Privacy settings coming soon.'), color: BRAND_PRIMARY },
    { icon: 'help-circle-outline', label: 'Help & Support', action: () => Alert.alert('Coming Soon', 'Support center coming soon.'), color: BRAND_PRIMARY },
    { icon: 'information-circle-outline', label: 'About App', action: () => Alert.alert('SyncPro v1.0', 'Book smarter. Live better.\nBuilt with ❤ by SyncPro.'), color: BRAND_PRIMARY },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>

        {/* Profile Hero */}
        <View style={styles.heroCard}>
          {/* Avatar */}
          <TouchableOpacity style={styles.avatarContainer} onPress={handlePickAvatar} activeOpacity={0.8}>
            {isUploadingAvatar ? (
              <View style={[styles.avatarCircle, styles.avatarLoading]}>
                <ActivityIndicator color={WHITE} />
              </View>
            ) : profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{getInitials()}</Text>
              </View>
            )}
            <View style={styles.cameraBtn}>
              <Ionicons name="camera" size={14} color={WHITE} />
            </View>
          </TouchableOpacity>

          {/* Name & Email */}
          <Text style={styles.heroName}>
            {profile?.full_name || user?.email?.split('@')[0] || 'User'}
          </Text>
          <Text style={styles.heroEmail}>{user?.email}</Text>
          {profile?.phone && (
            <Text style={styles.heroPhone}>{profile.phone}</Text>
          )}

          {/* Edit Button */}
          <TouchableOpacity style={styles.editProfileBtn} onPress={openEditModal} activeOpacity={0.8}>
            <Ionicons name="pencil-outline" size={15} color={BRAND_PRIMARY} />
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{upcomingCount}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{pastCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{appointments.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, idx) => (
              <React.Fragment key={item.label}>
                <TouchableOpacity style={styles.menuItem} onPress={item.action} activeOpacity={0.7}>
                  <View style={[styles.menuIconContainer, { backgroundColor: BRAND_LIGHT }]}>
                    <Ionicons name={item.icon as any} size={18} color={item.color} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={TEXT_SECONDARY} />
                </TouchableOpacity>
                {idx < menuItems.length - 1 && <View style={styles.menuDivider} />}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Sign Out */}
        <View style={styles.signOutSection}>
          <TouchableOpacity style={styles.signOutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={18} color={ERROR} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>SyncPro v1.0.0</Text>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={isEditModalVisible} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          style={{ flex: 1, backgroundColor: BG }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsEditModalVisible(false)} style={styles.modalCloseBtn}>
              <Ionicons name="close" size={22} color={TEXT_PRIMARY} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            {/* Avatar picker in modal */}
            <TouchableOpacity style={styles.modalAvatarContainer} onPress={handlePickAvatar} activeOpacity={0.8}>
              {profile?.avatar_url ? (
                <Image source={{ uri: profile.avatar_url }} style={styles.modalAvatar} />
              ) : (
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarInitials}>{getInitials()}</Text>
                </View>
              )}
              <View style={styles.cameraBtn}>
                <Ionicons name="camera" size={14} color={WHITE} />
              </View>
            </TouchableOpacity>

            <Text style={styles.modalAvatarHint}>Tap to change profile photo</Text>

            {/* Full Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <View style={[styles.inputWrapper, focusedField === 'name' && styles.inputWrapperFocused]}>
                <Ionicons name="person-outline" size={18} color={focusedField === 'name' ? BRAND_PRIMARY : TEXT_SECONDARY} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.inputField}
                  value={editFullName}
                  onChangeText={setEditFullName}
                  placeholder="Your full name"
                  placeholderTextColor={TEXT_SECONDARY}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Email (read-only) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email Address</Text>
              <View style={[styles.inputWrapper, { opacity: 0.6 }]}>
                <Ionicons name="mail-outline" size={18} color={TEXT_SECONDARY} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.inputField}
                  value={user?.email || ''}
                  editable={false}
                  placeholderTextColor={TEXT_SECONDARY}
                />
              </View>
              <Text style={styles.fieldHint}>Email cannot be changed here.</Text>
            </View>

            {/* Phone */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Phone Number</Text>
              <View style={[styles.inputWrapper, focusedField === 'phone' && styles.inputWrapperFocused]}>
                <Ionicons name="call-outline" size={18} color={focusedField === 'phone' ? BRAND_PRIMARY : TEXT_SECONDARY} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.inputField}
                  value={editPhone}
                  onChangeText={setEditPhone}
                  placeholder="+1 (555) 000-0000"
                  placeholderTextColor={TEXT_SECONDARY}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
              onPress={handleSaveProfile}
              disabled={isSaving}
              activeOpacity={0.85}
            >
              {isSaving ? (
                <ActivityIndicator color={WHITE} />
              ) : (
                <>
                  <Ionicons name="checkmark" size={18} color={WHITE} />
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    letterSpacing: -0.4,
  },
  heroCard: {
    backgroundColor: WHITE,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: BRAND_PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BRAND_PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarLoading: {
    backgroundColor: BRAND_DARK,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 24,
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '800',
    color: WHITE,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: BRAND_PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: WHITE,
  },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  heroEmail: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginBottom: 4,
  },
  heroPhone: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginBottom: 16,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: BRAND_PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: BRAND_LIGHT,
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '700',
    color: BRAND_PRIMARY,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: WHITE,
    marginHorizontal: 20,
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
  statBox: { alignItems: 'center' },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: BRAND_PRIMARY,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    fontWeight: '600',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: BORDER_COLOR,
  },
  menuSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: TEXT_SECONDARY,
    letterSpacing: 1,
    marginBottom: 10,
    paddingLeft: 4,
  },
  menuCard: {
    backgroundColor: WHITE,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  menuIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: TEXT_PRIMARY,
  },
  menuDivider: {
    height: 1,
    backgroundColor: BORDER_COLOR,
    marginLeft: 68,
  },
  signOutSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ERROR_SOFT,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#FECACA',
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '700',
    color: ERROR,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginBottom: 40,
    opacity: 0.6,
  },
  // Modal styles
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
    backgroundColor: WHITE,
  },
  modalCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  modalContent: {
    padding: 24,
  },
  modalAvatarContainer: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  modalAvatar: {
    width: 90,
    height: 90,
    borderRadius: 24,
  },
  modalAvatarHint: {
    textAlign: 'center',
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginBottom: 28,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WHITE,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 14,
    height: 52,
  },
  inputWrapperFocused: {
    borderColor: BRAND_PRIMARY,
    backgroundColor: BRAND_LIGHT,
  },
  inputField: {
    flex: 1,
    fontSize: 15,
    color: TEXT_PRIMARY,
    paddingVertical: 0,
  },
  fieldHint: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 4,
    paddingLeft: 2,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: BRAND_PRIMARY,
    borderRadius: 14,
    height: 54,
    marginTop: 8,
    shadowColor: BRAND_PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  saveBtnText: {
    color: WHITE,
    fontSize: 16,
    fontWeight: '700',
  },
});
