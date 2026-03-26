export const appTheme = {
  colors: {
    // Dark theme palette from ColorHunt:
    // #F5F2F2 #FEB05D #5A7ACD #2B2A2A
    primary: '#5A7ACD', // blue
    accent: '#FEB05D', // orange

    background: '#2B2A2A',
    // Use subtle translucent “cards” so content stays readable on dark.
    card: 'rgba(245,242,242,0.06)',

    text: '#F5F2F2',
    subtext: 'rgba(245,242,242,0.72)',

    tabInactive: 'rgba(245,242,242,0.55)',

    // Keep completion highlights consistent with the orange palette.
    success: '#FEB05D',
    border: 'rgba(245,242,242,0.16)',
  },
};

export const appFonts = {
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;

