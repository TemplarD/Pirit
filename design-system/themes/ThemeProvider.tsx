'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark' | 'game' | 'desktop' | 'cyberpunk';

export interface ThemeConfig {
  mode: ThemeMode;
  colors: {
    background: string;
    surface: string;
    surfaceSecondary: string;
    surfaceTertiary: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    textInverse: string;
    border: string;
    borderFocus: string;
    primary: string;
    primaryHover: string;
    primaryActive: string;
    accent: string;
    accentHover: string;
    accentActive: string;
    overlay: string;
    shadow: string;
    shadowHover: string;
  };
  fonts: {
    sans: string;
    display: string;
    mono: string;
  };
  radius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
  shadows: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  transitions: {
    fast: string;
    normal: string;
    slow: string;
  };
}

const themes: Record<ThemeMode, ThemeConfig> = {
  light: {
    mode: 'light',
    colors: {
      background: '#FFFFFF',
      surface: '#FFFFFF',
      surfaceSecondary: '#FAFAFA',
      surfaceTertiary: '#F5F5F5',
      textPrimary: '#1E3A5F',
      textSecondary: '#486581',
      textTertiary: '#757575',
      textInverse: '#FFFFFF',
      border: '#E0E0E0',
      borderFocus: '#1E3A5F',
      primary: '#1E3A5F',
      primaryHover: '#243B53',
      primaryActive: '#102A43',
      accent: '#E8A838',
      accentHover: '#CC872E',
      accentActive: '#A66A25',
      overlay: 'rgba(30, 58, 95, 0.6)',
      shadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      shadowHover: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    },
    fonts: {
      sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      display: "'Space Grotesk', 'Inter', sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    radius: { sm: '4px', md: '6px', lg: '8px', xl: '12px', full: '9999px' },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px' },
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    },
    transitions: { fast: '150ms ease', normal: '200ms ease', slow: '300ms ease' },
  },
  dark: {
    mode: 'dark',
    colors: {
      background: '#0F172A',
      surface: '#1E293B',
      surfaceSecondary: '#334155',
      surfaceTertiary: '#475569',
      textPrimary: '#F8FAFC',
      textSecondary: '#CBD5E1',
      textTertiary: '#94A3B8',
      textInverse: '#0F172A',
      border: '#334155',
      borderFocus: '#E8A838',
      primary: '#E8A838',
      primaryHover: '#FFB033',
      primaryActive: '#FFC266',
      accent: '#1E3A5F',
      accentHover: '#243B53',
      accentActive: '#334E68',
      overlay: 'rgba(15, 23, 42, 0.8)',
      shadow: '0 1px 3px 0 rgb(0 0 0 / 0.3), 0 1px 2px -1px rgb(0 0 0 / 0.3)',
      shadowHover: '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
    },
    fonts: {
      sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      display: "'Space Grotesk', 'Inter', sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    radius: { sm: '4px', md: '6px', lg: '8px', xl: '12px', full: '9999px' },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px' },
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.4)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
      xl: '0 20px 25px -5px rgb(0 0 0 / 0.5), 0 8px 10px -6px rgb(0 0 0 / 0.5)',
    },
    transitions: { fast: '150ms ease', normal: '200ms ease', slow: '300ms ease' },
  },
  game: {
    mode: 'game',
    colors: {
      background: '#0A0E1A',
      surface: '#111827',
      surfaceSecondary: '#1F2937',
      surfaceTertiary: '#374151',
      textPrimary: '#F9FAFB',
      textSecondary: '#D1D5DB',
      textTertiary: '#9CA3AF',
      textInverse: '#0A0E1A',
      border: '#374151',
      borderFocus: '#FBBF24',
      primary: '#FBBF24',
      primaryHover: '#FCD34D',
      primaryActive: '#FDE047',
      accent: '#EF4444',
      accentHover: '#F87171',
      accentActive: '#FCA5A5',
      overlay: 'rgba(10, 14, 26, 0.9)',
      shadow: '0 4px 6px -1px rgb(251 191 36 / 0.1), 0 2px 4px -2px rgb(251 191 36 / 0.1)',
      shadowHover: '0 20px 25px -5px rgb(251 191 36 / 0.2), 0 8px 10px -6px rgb(251 191 36 / 0.2)',
    },
    fonts: {
      sans: "'Orbitron', 'Inter', sans-serif",
      display: "'Orbitron', 'Space Grotesk', sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    radius: { sm: '2px', md: '4px', lg: '6px', xl: '8px', full: '9999px' },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px' },
    shadows: {
      sm: '0 0 4px rgb(251 191 36 / 0.3)',
      md: '0 0 8px rgb(251 191 36 / 0.4), 0 4px 6px -1px rgb(0 0 0 / 0.3)',
      lg: '0 0 16px rgb(251 191 36 / 0.5), 0 10px 15px -3px rgb(0 0 0 / 0.3)',
      xl: '0 0 32px rgb(251 191 36 / 0.6), 0 20px 25px -5px rgb(0 0 0 / 0.4)',
    },
    transitions: { fast: '100ms ease', normal: '150ms ease', slow: '200ms ease' },
  },
  desktop: {
    mode: 'desktop',
    colors: {
      background: '#E8E8E8',
      surface: '#FFFFFF',
      surfaceSecondary: '#F0F0F0',
      surfaceTertiary: '#E0E0E0',
      textPrimary: '#1A1A1A',
      textSecondary: '#404040',
      textTertiary: '#606060',
      textInverse: '#FFFFFF',
      border: '#C0C0C0',
      borderFocus: '#0078D7',
      primary: '#0078D7',
      primaryHover: '#106EBE',
      primaryActive: '#005A9E',
      accent: '#0078D7',
      accentHover: '#106EBE',
      accentActive: '#005A9E',
      overlay: 'rgba(0, 0, 0, 0.5)',
      shadow: '1px 1px 0 #FFFFFF, 2px 2px 0 #C0C0C0',
      shadowHover: '2px 2px 0 #FFFFFF, 4px 4px 0 #C0C0C0',
    },
    fonts: {
      sans: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      display: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      mono: "'Consolas', 'Courier New', monospace",
    },
    radius: { sm: '0', md: '2px', lg: '4px', xl: '4px', full: '9999px' },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px' },
    shadows: {
      sm: '1px 1px 0 #FFFFFF, 2px 2px 0 #C0C0C0',
      md: '2px 2px 0 #FFFFFF, 4px 4px 0 #C0C0C0',
      lg: '3px 3px 0 #FFFFFF, 6px 6px 0 #C0C0C0',
      xl: '4px 4px 0 #FFFFFF, 8px 8px 0 #C0C0C0',
    },
    transitions: { fast: '0ms', normal: '0ms', slow: '0ms' },
  },
  cyberpunk: {
    mode: 'cyberpunk',
    colors: {
      background: '#0D0221',
      surface: '#1A0B3D',
      surfaceSecondary: '#2D1B4E',
      surfaceTertiary: '#3D2B5E',
      textPrimary: '#00FFFF',
      textSecondary: '#FF00FF',
      textTertiary: '#FFFF00',
      textInverse: '#0D0221',
      border: '#FF00FF',
      borderFocus: '#00FFFF',
      primary: '#FF00FF',
      primaryHover: '#FF33FF',
      primaryActive: '#FF66FF',
      accent: '#00FFFF',
      accentHover: '#33FFFF',
      accentActive: '#66FFFF',
      overlay: 'rgba(13, 2, 33, 0.9)',
      shadow: '0 0 10px #FF00FF, 0 0 20px #00FFFF',
      shadowHover: '0 0 20px #FF00FF, 0 0 40px #00FFFF',
    },
    fonts: {
      sans: "'Rajdhani', 'Inter', sans-serif",
      display: "'Orbitron', 'Rajdhani', sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    radius: { sm: '2px', md: '4px', lg: '8px', xl: '12px', full: '9999px' },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px' },
    shadows: {
      sm: '0 0 5px #FF00FF',
      md: '0 0 10px #FF00FF, 0 0 20px #00FFFF',
      lg: '0 0 20px #FF00FF, 0 0 40px #00FFFF',
      xl: '0 0 30px #FF00FF, 0 0 60px #00FFFF',
    },
    transitions: { fast: '50ms ease', normal: '100ms ease', slow: '150ms ease' },
  },
};

interface ThemeContextValue {
  theme: ThemeConfig;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleDark: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ 
  children, 
  defaultMode = 'light',
  storageKey = 'perit-theme',
}: { 
  children: ReactNode; 
  defaultMode?: ThemeMode;
  storageKey?: string;
}) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem(storageKey) as ThemeMode) || defaultMode;
    }
    return defaultMode;
  });

  const theme = useMemo(() => themes[mode], [mode]);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, newMode);
      document.documentElement.setAttribute('data-theme', newMode);
    }
  };

  const toggleDark = () => {
    setMode(mode === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.setAttribute('data-theme', mode);
    }
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ theme, mode, setMode, toggleDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function useThemeStyles() {
  const { theme } = useTheme();
  return theme;
}

export { themes };