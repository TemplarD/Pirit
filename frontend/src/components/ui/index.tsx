// ═══════════════════════════════════════════════════════════════════
//  UI-компоненты сайта в фирменной палитре (primary — графитово-синий,
//  accent — золото). Используй: import { Button, Sticker } from '@/components/ui'
// ═══════════════════════════════════════════════════════════════════

'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

// ──────────── КНОПКА ────────────
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  icon?: ReactNode;
  /** Если задан — рендерится ссылка <a>, а не <button> */
  href?: string;
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<'button'>, 'children'>;

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-600 hover:bg-primary-700 text-white shadow-md hover:shadow-lg focus-visible:ring-primary-500',
  secondary:
    'bg-white text-primary-700 border border-primary-200 hover:border-primary-400 hover:bg-primary-50 shadow-sm dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600 dark:hover:bg-gray-700 focus-visible:ring-primary-400',
  ghost:
    'bg-white/10 text-white border border-white/30 hover:bg-white/20 backdrop-blur-sm focus-visible:ring-white',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg focus-visible:ring-red-500',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-base rounded-lg',
  lg: 'px-7 py-3 text-base rounded-xl',
  xl: 'px-9 py-4 text-lg rounded-xl',
};

const Button = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  href,
  className = '',
  ...props
}: ButtonProps) => {
  const classes = [
    'inline-flex items-center justify-center gap-2 font-semibold font-display',
    'transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className,
  ].join(' ');

  const content = (
    <>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      className={classes}
      {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
    >
      {content}
    </motion.button>
  );
};

// ──────────── ПЛАШКА-СТИКЕР ────────────
interface StickerProps {
  children: ReactNode;
  color?: 'accent' | 'light';
  className?: string;
}

const Sticker = ({ children, color = 'light', className = '' }: StickerProps) => {
  const colors: Record<'accent' | 'light', string> = {
    accent: 'bg-accent-500 text-gray-900 border-accent-400',
    light: 'bg-white/10 text-white border-white/40 backdrop-blur-sm',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border shadow-sm ${colors[color]} ${className}`}
    >
      {children}
    </span>
  );
};

export { Button, Sticker };
