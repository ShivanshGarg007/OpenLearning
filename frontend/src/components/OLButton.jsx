import { forwardRef } from 'react';

const variants = {
  primary: 'bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[#456b82] shadow-md shadow-[var(--color-primary)]/20 hover:shadow-[var(--color-primary)]/30',
  secondary: 'bg-[var(--color-surface-card)] text-[var(--color-ink)] border border-[var(--color-hairline)] hover:bg-gray-50 shadow-sm',
  ghost: 'text-[#525252] hover:text-[var(--color-ink)] hover:bg-black/5',
  danger: 'bg-red-500 text-[var(--color-on-primary)] hover:bg-red-600 shadow-md shadow-red-500/20',
};

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-14 px-8 text-base',
};

const OLButton = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  ...props
}, ref) => {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-[var(--rounded-lg)] font-semibold
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `.trim()}
      {...props}
    >
      {loading && (
        <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
      )}
      {children}
    </button>
  );
});

OLButton.displayName = 'OLButton';

export default OLButton;
