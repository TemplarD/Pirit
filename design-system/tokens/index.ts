import type { ColorTokens, SpacingTokens, TypographyTokens, BorderTokens, ShadowTokens, BreakpointTokens } from './types';

export const colors: ColorTokens = {
  // Brand colors
  brand: {
    50: '#F0F4F8',
    100: '#D9E2EC',
    200: '#BCCCDC',
    300: '#9FB3C8',
    400: '#829AB1',
    500: '#627D98',
    600: '#486581',
    700: '#334E68',
    800: '#243B53',
    900: '#1E3A5F',  // Primary dark blue
    950: '#102A43',
  },
  // Accent gold
  accent: {
    50: '#FFF8E7',
    100: '#FFEDCC',
    200: '#FFD999',
    300: '#FFC266',
    400: '#FFB033',
    500: '#E8A838',  // Primary gold
    600: '#CC872E',
    700: '#A66A25',
    800: '#7D501D',
    900: '#5C3A16',
  },
  // Semantic colors
  semantic: {
    success: {
      light: '#2E7D32',
      main: '#2E7D32',
      dark: '#1B5E20',
      bg: '#E8F5E9',
    },
    warning: {
      light: '#F57F17',
      main: '#F57F17',
      dark: '#E65100',
      bg: '#FFF8E1',
    },
    error: {
      light: '#C62828',
      main: '#C62828',
      dark: '#B71C1C',
      bg: '#FDEAEB',
    },
    info: {
      light: '#0277BD',
      main: '#0277BD',
      dark: '#01579B',
      bg: '#E1F5FE',
    },
  },
  // Neutral grays - warm
  neutral: {
    0: '#FFFFFF',
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
    950: '#121212',
    1000: '#000000',
  },
  // Surface colors
  surface: {
    primary: '#FFFFFF',
    secondary: '#FAFAFA',
    tertiary: '#F5F5F5',
    inverse: '#1E3A5F',
    overlay: 'rgba(30, 58, 95, 0.6)',
  },
  // Text colors
  text: {
    primary: '#1E3A5F',
    secondary: '#486581',
    tertiary: '#757575',
    inverse: '#FFFFFF',
    disabled: '#BDBDBD',
    link: '#1E3A5F',
    linkHover: '#334E68',
  },
  // Border colors
  border: {
    light: '#E0E0E0',
    main: '#BDBDBD',
    dark: '#9E9E9E',
    focus: '#1E3A5F',
    error: '#C62828',
  },
  // Action colors
  action: {
    primary: '#1E3A5F',
    primaryHover: '#243B53',
    primaryActive: '#102A43',
    secondary: '#FFFFFF',
    secondaryHover: '#F5F5F5',
    secondaryActive: '#EEEEEE',
  },
};

export const spacing: SpacingTokens = {
  0: '0',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px
  32: '8rem',     // 128px
};

export const typography: TypographyTokens = {
  fontFamilies: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    display: "'Space Grotesk', 'Inter', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },
  fontSizes: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
    '6xl': '3.75rem',  // 60px
  },
  fontWeights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeights: {
    tight: 1.1,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  letterSpacings: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
};

export const borders: BorderTokens = {
  widths: {
    none: '0',
    thin: '1px',
    medium: '2px',
    thick: '4px',
  },
  radii: {
    none: '0',
    sm: '0.25rem',    // 4px
    md: '0.375rem',   // 6px
    lg: '0.5rem',     // 8px
    xl: '0.75rem',    // 12px
    '2xl': '1rem',    // 16px
    full: '9999px',
  },
};

export const shadows: ShadowTokens = {
  none: 'none',
  xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  focus: '0 0 0 3px rgb(30 58 95 / 0.4)',
};

export const breakpoints: BreakpointTokens = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const transitions = {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
};

export const zIndices = {
  hide: -1,
  base: 0,
  dropdown: 100,
  sticky: 200,
  fixed: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
  toast: 800,
};