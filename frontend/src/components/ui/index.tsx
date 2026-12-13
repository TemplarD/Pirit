// ═══════════════════════════════════════════════════════════════════
//  PERIT DESIGN SYSTEM — COMPONENTS
//  Красивые компоненты с анимациями, hover-эффектами, тенями
//  Импортируй в любом компоненте: import { Button, Card, ... } from '@/components/ui'
// ═══════════════════════════════════════════════════════════════════

'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

// ──────────── КНОПКА ────────────
type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
  icon?: ReactNode;
} & React.ComponentPropsWithoutRef<typeof motion.button>;

const PeritButton = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  className = '',
  ...props
}: ButtonProps) => {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5',
    secondary: 'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 shadow-md hover:shadow-lg transform hover:-translate-y-0.5',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 shadow-none hover:shadow-none transform hover:-translate-y-0',
    danger: 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-lg',
    md: 'px-6 py-2.5 text-base rounded-xl',
    lg: 'px-8 py-3 text-lg rounded-2xl',
    xl: 'px-10 py-4 text-xl rounded-3xl',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`font-semibold font-display transition-all duration-300 flex items-center justify-center gap-2 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </motion.button>
  );
};

// ──────────── КАРТОЧКА ────────────
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated' | 'interactive';
  children: ReactNode;
}

const PeritCard = ({
  variant = 'default',
  children,
  className = '',
  ...props
}: CardProps) => {
  const variants = {
    default: 'bg-white rounded-2xl shadow-md border border-gray-100',
    glass: 'bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30',
    elevated: 'bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-300',
    interactive: 'group bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer',
  };

  return (
    <div className={`${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};

// ──────────── ОКНО (desktop-style) ────────────
interface WindowProps {
  title: string;
  icon?: ReactNode;
  onClose?: () => void;
  onMinimize?: () => void;
  children: ReactNode;
  className?: string;
}

const Window = ({ title, icon, onClose, onMinimize, children, className = '' }: WindowProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`bg-white rounded-2xl shadow-2xl border-2 border-blue-200 overflow-hidden ${className}`}
    >
      {/* Заголовок окна */}
      <div className="bg-gradient-to-r from-gray-100 to-gray-200 px-4 py-2 flex items-center justify-between border-b-2 border-blue-200">
        <div className="flex items-center gap-2">
          {icon && <span className="text-blue-600">{icon}</span>}
          <span className="font-display font-semibold text-gray-800 dark:text-gray-100 text-sm">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          {onMinimize && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onMinimize}
              className="w-6 h-6 rounded-full bg-gray-300 hover:bg-gray-400 flex items-center justify-center transition-colors"
            >
              <span className="text-gray-700 dark:text-gray-200 text-xs mb-0.5">□</span>
            </motion.button>
          )}
          {onClose && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-6 h-6 rounded-full bg-red-400 hover:bg-red-500 flex items-center justify-center text-white transition-colors"
            >
              <span className="text-xs mb-0.5">×</span>
            </motion.button>
          )}
        </div>
      </div>
      <div className="p-1">{children}</div>
    </motion.div>
  );
};

// ──────────── СТИКЕР ────────────
interface StickerProps {
  children: ReactNode;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red';
  className?: string;
}

const Sticker = ({ children, color = 'blue', className = '' }: StickerProps) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    green: 'bg-green-100 text-green-800 border-green-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    red: 'bg-red-100 text-red-800 border-red-200',
  };

  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${colors[color]} ${className}`}
    >
      {children}
    </motion.span>
  );
};

// ──────────── ТЕМНЫЙ ФОН С ЧАСТИЦАМИ ────────────
interface ParticleBackgroundProps {
  count?: number;
  className?: string;
}

const ParticleBackground = ({ count = 60, className = '' }: ParticleBackgroundProps) => {
  const particles = Array.from({ length: count }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    opacity: Math.random() * 0.3 + 0.1,
  }));

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-blue-400"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [p.opacity, p.opacity * 1.5, p.opacity],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// ──────────── ГРАДИЕНТНЫЙ ФОН ────────────
const GradientBackground = ({ className = '' }: { className?: string }) => {
  return (
    <div
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{
        background: 'radial-gradient(circle at 20% 50%, #dbeafe 0%, transparent 50%), radial-gradient(circle at 80% 80%, #ede9fe 0%, transparent 50%)',
      }}
    />
  );
};

// Экспорты
export {
  PeritButton as Button,
  PeritCard as Card,
  Window,
  Sticker,
  ParticleBackground,
  GradientBackground,
};
