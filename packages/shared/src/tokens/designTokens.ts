export const designTokens = {
  dark: {
    bgPrimary: '#090B0E', // Deep Obsidian
    bgSurface: '#12161C', // Charcoal Surface
    bgElevated: '#181E27', // Layered Card
    bgInteractive: '#1F2733',
    borderSubtle: '#26303F',
    borderStrong: '#344257',
    textPrimary: '#F4F7FA',
    textSecondary: '#9AA8BC',
    textMuted: '#68778C',
    accentLime: '#C8FF00', // Electric Lime
    accentBlue: '#00B4FF', // Electric Blue
    accentEmerald: '#10B981', // Green Readiness
    accentCyan: '#06B6D4',
    accentAmber: '#F59E0B', // Amber Readiness / Ramadan Glow
    accentCoral: '#FF5A5F', // Red Readiness / Safety Alert
    accentSand: '#E8C99B', // Warm GCC Sand
  },
  light: {
    bgPrimary: '#F5F7FA',
    bgSurface: '#FFFFFF',
    bgElevated: '#EDF1F7',
    bgInteractive: '#E2E8F0',
    borderSubtle: '#D7E0EC',
    borderStrong: '#BAC7D9',
    textPrimary: '#0D131C',
    textSecondary: '#475569',
    textMuted: '#64748B',
    accentLime: '#5D9B00',
    accentBlue: '#0077CC',
    accentEmerald: '#059669',
    accentCyan: '#0891B2',
    accentAmber: '#D97706',
    accentCoral: '#E11D48',
    accentSand: '#B08952',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 28,
    pill: 999,
  },
  typography: {
    fontEn: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    fontAr: 'Cairo, Tajawal, -apple-system, sans-serif',
    hero: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.6 },
    h1: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.4 },
    h2: { fontSize: 18, fontWeight: '700' as const, letterSpacing: -0.2 },
    body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
    caption: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.3 },
    mono: { fontSize: 14, fontWeight: '700' as const, fontVariant: ['tabular-nums' as const] },
  },
} as const;
