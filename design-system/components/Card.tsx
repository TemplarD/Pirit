'use client';

import React, { forwardRef, HTMLAttributes } from 'react';
import { useThemeStyles } from '../themes/ThemeProvider';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  image?: string;
  imageAlt?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      variant = 'default',
      padding = 'md',
      hoverable = false,
      image,
      imageAlt,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const theme = useThemeStyles();

    const paddingStyles = {
      none: { padding: 0 },
      sm: { padding: theme.spacing.sm },
      md: { padding: theme.spacing.md },
      lg: { padding: theme.spacing.lg },
    };

    const variantStyles = {
      default: {
        background: theme.colors.surface,
        border: `1px solid ${theme.colors.border}`,
        boxShadow: theme.shadows.sm,
      },
      outlined: {
        background: theme.colors.surface,
        border: `2px solid ${theme.colors.border}`,
        boxShadow: 'none',
      },
      elevated: {
        background: theme.colors.surface,
        border: 'none',
        boxShadow: theme.shadows.lg,
      },
      filled: {
        background: theme.colors.surfaceSecondary,
        border: 'none',
        boxShadow: 'none',
      },
    };

    const baseStyle = {
      borderRadius: theme.radius.xl,
      overflow: 'hidden',
      transition: `all ${theme.transitions.normal}`,
      ...paddingStyles[padding],
      ...variantStyles[variant],
    };

    const hoverStyle = hoverable ? {
      '&:hover': {
        boxShadow: theme.shadows.lg,
        transform: 'translateY(-2px)',
        borderColor: theme.colors.borderFocus,
      },
    } : {};

    return (
      <div
        ref={ref}
        style={{ ...baseStyle, ...style } as React.CSSProperties}
        className={className}
        {...props}
      >
        {image && (
          <img
            src={image}
            alt={imageAlt || ''}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              marginBottom: padding !== 'none' ? theme.spacing.md : 0,
              borderRadius: `${theme.radius.xl} ${theme.radius.xl} 0 0`,
              objectFit: 'cover',
            }}
          />
        )}
        <div>{children}</div>
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', style, ...props }, ref) => {
    const theme = useThemeStyles();
    return (
      <div
        ref={ref}
        style={{
          marginBottom: theme.spacing.md,
          paddingBottom: theme.spacing.md,
          borderBottom: `1px solid ${theme.colors.border}`,
          ...style,
        } as React.CSSProperties}
        className={className}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ children, className = '', style, ...props }, ref) => {
    const theme = useThemeStyles();
    return (
      <h3
        ref={ref}
        style={{
          margin: 0,
          fontFamily: theme.fonts.display,
          fontSize: theme.typography.fontSizes.xl,
          fontWeight: theme.typography.fontWeights.semibold,
          color: theme.colors.textPrimary,
          ...style,
        } as React.CSSProperties}
        className={className}
        {...props}
      >
        {children}
      </h3>
    );
  }
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ children, className = '', style, ...props }, ref) => {
    const theme = useThemeStyles();
    return (
      <p
        ref={ref}
        style={{
          margin: `${theme.spacing.xs} 0 0`,
          fontSize: theme.typography.fontSizes.sm,
          color: theme.colors.textSecondary,
          lineHeight: theme.typography.lineHeights.relaxed,
          ...style,
        } as React.CSSProperties}
        className={className}
        {...props}
      >
        {children}
      </p>
    );
  }
);
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{ ...style } as React.CSSProperties}
        className={className}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', style, ...props }, ref) => {
    const theme = useThemeStyles();
    return (
      <div
        ref={ref}
        style={{
          marginTop: theme.spacing.md,
          paddingTop: theme.spacing.md,
          borderTop: `1px solid ${theme.colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: theme.spacing.sm,
          ...style,
        } as React.CSSProperties}
        className={className}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardFooter.displayName = 'CardFooter';