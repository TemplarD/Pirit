'use client';

import React, { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { useThemeStyles } from '../themes/ThemeProvider';

interface InputBaseProps {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, InputBaseProps {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = true,
      leftIcon,
      rightIcon,
      className = '',
      style,
      id,
      ...props
    },
    ref
  ) => {
    const theme = useThemeStyles();
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText && !error ? `${inputId}-helper` : undefined;

    const wrapperStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.xs,
      width: fullWidth ? '100%' : 'auto',
      ...style,
    };

    const labelStyle = {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium,
      color: theme.colors.textPrimary,
    };

    const inputWrapperStyle = {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    };

    const inputStyle = {
      width: '100%',
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      paddingLeft: leftIcon ? theme.spacing.xl : theme.spacing.md,
      paddingRight: rightIcon ? theme.spacing.xl : theme.spacing.md,
      fontFamily: theme.fonts.sans,
      fontSize: theme.typography.fontSizes.base,
      lineHeight: theme.typography.lineHeights.normal,
      color: theme.colors.textPrimary,
      background: theme.colors.surface,
      border: `1px solid ${error ? theme.colors.border.error : theme.colors.border}`,
      borderRadius: theme.radius.md,
      outline: 'none',
      transition: `all ${theme.transitions.fast}`,
      '&:focus': {
        borderColor: theme.colors.borderFocus,
        boxShadow: theme.shadows.focus,
      },
      '&:disabled': {
        background: theme.colors.surfaceTertiary,
        color: theme.colors.textDisabled,
        cursor: 'not-allowed',
      },
      '&::placeholder': {
        color: theme.colors.textTertiary,
      },
    };

    const iconStyle = {
      position: 'absolute',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: theme.colors.textTertiary,
      pointerEvents: 'none',
    };

    return (
      <div style={wrapperStyle as React.CSSProperties} className={className}>
        {label && <label htmlFor={inputId} style={labelStyle as React.CSSProperties}>{label}</label>}
        <div style={inputWrapperStyle as React.CSSProperties}>
          {leftIcon && <span style={{ ...iconStyle, left: theme.spacing.sm }}>{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            style={inputStyle as React.CSSProperties}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={errorId || helperId}
            {...props}
          />
          {rightIcon && <span style={{ ...iconStyle, right: theme.spacing.sm }}>{rightIcon}</span>}
        </div>
        {error && (
          <p id={errorId} style={{ margin: 0, fontSize: theme.typography.fontSizes.xs, color: theme.colors.border.error }}>
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} style={{ margin: 0, fontSize: theme.typography.fontSizes.xs, color: theme.colors.textTertiary }}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, InputBaseProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = true,
      className = '',
      style,
      id,
      ...props
    },
    ref
  ) => {
    const theme = useThemeStyles();
    const inputId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText && !error ? `${inputId}-helper` : undefined;

    const wrapperStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.xs,
      width: fullWidth ? '100%' : 'auto',
      ...style,
    };

    const labelStyle = {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium,
      color: theme.colors.textPrimary,
    };

    const textareaStyle = {
      width: '100%',
      padding: theme.spacing.md,
      fontFamily: theme.fonts.sans,
      fontSize: theme.typography.fontSizes.base,
      lineHeight: theme.typography.lineHeights.normal,
      color: theme.colors.textPrimary,
      background: theme.colors.surface,
      border: `1px solid ${error ? theme.colors.border.error : theme.colors.border}`,
      borderRadius: theme.radius.md,
      outline: 'none',
      resize: 'vertical',
      minHeight: '100px',
      transition: `all ${theme.transitions.fast}`,
      '&:focus': {
        borderColor: theme.colors.borderFocus,
        boxShadow: theme.shadows.focus,
      },
      '&:disabled': {
        background: theme.colors.surfaceTertiary,
        color: theme.colors.textDisabled,
        cursor: 'not-allowed',
      },
      '&::placeholder': {
        color: theme.colors.textTertiary,
      },
    };

    return (
      <div style={wrapperStyle as React.CSSProperties} className={className}>
        {label && <label htmlFor={inputId} style={labelStyle as React.CSSProperties}>{label}</label>}
        <textarea
          ref={ref}
          id={inputId}
          style={textareaStyle as React.CSSProperties}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={errorId || helperId}
          {...props}
        />
        {error && (
          <p id={errorId} style={{ margin: 0, fontSize: theme.typography.fontSizes.xs, color: theme.colors.border.error }}>
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} style={{ margin: 0, fontSize: theme.typography.fontSizes.xs, color: theme.colors.textTertiary }}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, InputBaseProps {
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = true,
      options,
      className = '',
      style,
      id,
      placeholder,
      ...props
    },
    ref
  ) => {
    const theme = useThemeStyles();
    const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${selectId}-error` : undefined;
    const helperId = helperText && !error ? `${selectId}-helper` : undefined;

    const wrapperStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.xs,
      width: fullWidth ? '100%' : 'auto',
      ...style,
    };

    const labelStyle = {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium,
      color: theme.colors.textPrimary,
    };

    const selectStyle = {
      width: '100%',
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      paddingRight: theme.spacing.xl,
      fontFamily: theme.fonts.sans,
      fontSize: theme.typography.fontSizes.base,
      lineHeight: theme.typography.lineHeights.normal,
      color: theme.colors.textPrimary,
      background: theme.colors.surface,
      border: `1px solid ${error ? theme.colors.border.error : theme.colors.border}`,
      borderRadius: theme.radius.md,
      outline: 'none',
      appearance: 'none',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23757575' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: `right ${theme.spacing.md} center`,
      transition: `all ${theme.transitions.fast}`,
      '&:focus': {
        borderColor: theme.colors.borderFocus,
        boxShadow: theme.shadows.focus,
      },
      '&:disabled': {
        background: theme.colors.surfaceTertiary,
        color: theme.colors.textDisabled,
        cursor: 'not-allowed',
      },
    };

    return (
      <div style={wrapperStyle as React.CSSProperties} className={className}>
        {label && <label htmlFor={selectId} style={labelStyle as React.CSSProperties}>{label}</label>}
        <select
          ref={ref}
          id={selectId}
          style={selectStyle as React.CSSProperties}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={errorId || helperId}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {error && (
          <p id={errorId} style={{ margin: 0, fontSize: theme.typography.fontSizes.xs, color: theme.colors.border.error }}>
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} style={{ margin: 0, fontSize: theme.typography.fontSizes.xs, color: theme.colors.textTertiary }}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Select.displayName = 'Select';