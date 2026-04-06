export const theme = {
  colors: {
    // Primary palette — deep indigo to violet
    primary: '#6366F1',        // Indigo-500
    primaryDark: '#4F46E5',    // Indigo-600
    primaryLight: '#818CF8',   // Indigo-400
    primarySoft: '#EEF2FF',    // Indigo-50

    // Accent
    accent: '#EC4899',         // Pink-500
    accentSoft: '#FDF2F8',

    // Semantic
    success: '#10B981',        // Emerald-500
    successSoft: '#ECFDF5',
    warning: '#F59E0B',        // Amber-500
    warningSoft: '#FFFBEB',
    error: '#EF4444',          // Red-500
    errorSoft: '#FEF2F2',
    info: '#3B82F6',           // Blue-500
    infoSoft: '#EFF6FF',

    // Backgrounds
    background: '#F8FAFC',     // Slate-50
    backgroundSecondary: '#F1F5F9', // Slate-100
    card: '#FFFFFF',
    cardElevated: '#FAFBFF',

    // Text
    text: '#0F172A',           // Slate-900
    textSecondary: '#64748B',  // Slate-500
    textTertiary: '#94A3B8',   // Slate-400
    textInverse: '#FFFFFF',
    textMuted: '#CBD5E1',      // Slate-300

    // Borders
    border: '#E2E8F0',         // Slate-200
    borderStrong: '#CBD5E1',   // Slate-300
    divider: '#F1F5F9',

    // Navigation
    tabBar: '#FFFFFF',
    tabBarBorder: '#E2E8F0',

    // Gradients (strings for use with LinearGradient)
    gradientPrimary: ['#6366F1', '#8B5CF6'],
    gradientAccent: ['#EC4899', '#F43F5E'],
    gradientSuccess: ['#10B981', '#059669'],
    gradientCard: ['#FFFFFF', '#F8FAFC'],

    // Status badge colors
    upcoming: '#6366F1',
    upcomingSoft: '#EEF2FF',
    past: '#64748B',
    pastSoft: '#F1F5F9',
    cancelled: '#EF4444',
    cancelledSoft: '#FEF2F2',

    // Legacy aliases for backward compat
    backgroundLight: '#F8FAFC',
    backgroundDark: '#0F172A',
    surfaceLight: '#FFFFFF',
    surfaceDark: '#1E293B',
    textLight: '#0F172A',
    textDark: '#FFFFFF',
    textSecondaryLight: '#64748B',
    textSecondaryDark: '#94A3B8',
    borderLight: '#E2E8F0',
    borderDark: '#334155',
    secondary: '#8B5CF6',
  },

  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
  },

  typography: {
    h1: {
      fontSize: 32,
      fontWeight: '800' as const,
      lineHeight: 40,
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 26,
      fontWeight: '700' as const,
      lineHeight: 32,
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600' as const,
      lineHeight: 28,
    },
    h4: {
      fontSize: 17,
      fontWeight: '600' as const,
      lineHeight: 24,
    },
    body: {
      fontSize: 15,
      fontWeight: '400' as const,
      lineHeight: 22,
    },
    bodyMedium: {
      fontSize: 15,
      fontWeight: '500' as const,
      lineHeight: 22,
    },
    caption: {
      fontSize: 13,
      fontWeight: '400' as const,
      lineHeight: 18,
    },
    label: {
      fontSize: 12,
      fontWeight: '600' as const,
      lineHeight: 16,
      letterSpacing: 0.5,
    },
    micro: {
      fontSize: 11,
      fontWeight: '500' as const,
      lineHeight: 14,
    },
  },

  borderRadius: {
    xs: 4,
    s: 8,
    m: 12,
    l: 16,
    xl: 24,
    xxl: 32,
    round: 9999,
  },

  shadows: {
    sm: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    lg: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 8,
    },
    colored: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 6,
    },
  },
};

export type Theme = typeof theme;
