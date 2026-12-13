'use client';

import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { useThemeStyles } from '../themes/ThemeProvider';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useThemeStyles();

    const sizeStyles = {
      xs: { padding: `${theme.spacing.xs} ${theme.spacing.sm}`, fontSize: '0.75rem', gap: theme.spacing.xs },
      sm: { padding: `${theme.spacing.xs} ${theme.spacing.md}`, fontSize: '0.875rem', gap: theme.spacing.sm },
      md: { padding: `${theme.spacing.sm} ${theme.spacing.lg}`, fontSize: '1rem', gap: theme.spacing.sm },
      lg: { padding: `${theme.spacing.md} ${theme.spacing.xl}`, fontSize: '1.125rem', gap: theme.spacing.md },
      xl: { padding: `${theme.spacing.lg} ${theme.spacing['2xl']}`, fontSize: '1.25rem', gap: theme.spacing.md },
    };

    const variantStyles = {
      primary: {
        background: theme.colors.primary,
        color: theme.colors.textInverse,
        border: 'none',
        '&:hover': { background: theme.colors.primaryHover },
        '&:active': { background: theme.colors.primaryActive },
      },
      secondary: {
        background: theme.colors.surface,
        color: theme.colors.textPrimary,
        border: `1px solid ${theme.colors.border}`,
        '&:hover': { background: theme.colors.surfaceSecondary },
        '&:active': { background: theme.colors.surfaceTertiary },
      },
      outline: {
        background: 'transparent',
        color: theme.colors.primary,
        border: `1px solid ${theme.colors.primary}`,
        '&:hover': { background: `${theme.colors.primary}10` },
        '&:active': { background: `${theme.colors.primary}20` },
      },
      ghost: {
        background: 'transparent',
        color: theme.colors.textPrimary,
        border: 'none',
        '&:hover': { background: theme.colors.surfaceSecondary },
        '&:active': { background: theme.colors.surfaceTertiary },
      },
      accent: {
        background: theme.colors.accent,
        color: theme.colors.textInverse,
        border: 'none',
        '&:hover': { background: theme.colors.accentHover },
        '&:active': { background: theme.colors.accentActive },
      },
    };

    const baseStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: theme.fonts.sans,
      fontWeight: 500,
      borderRadius: theme.radius.md,
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      opacity: disabled || loading ? 0.6 : 1,
      transition: `all ${theme.transitions.fast}`,
      width: fullWidth ? '100%' : 'auto',
      ...sizeStyles[size],
      ...variantStyles[variant],
    };

    return (
      <button
        ref={ref}
        style={{ ...baseStyle, ...style } as React.CSSProperties}
        className={className}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg
            style={{ width: '1em', height: '1em', animation: 'spin 1s linear infinite' }}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="31.4 31.4"
            />
            <style jsx>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
          </svg>
        ) : (
          <>
            {leftIcon && <span style={{ display: 'flex' }}>{leftIcon}</span>}
            {children}
            {rightIcon && <span style={{ display: 'flex' }}>{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';