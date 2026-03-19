import { forwardRef } from 'react';

const variants = {
  primary: 'bg-[#537D96] text-white hover:bg-[#456b82] shadow-md shadow-[#537D96]/20 hover:shadow-[#537D96]/30',
  secondary: 'bg-white text-[#1a1a1a] border border-[#E5E1D6] hover:bg-gray-50 shadow-sm',
  ghost: 'text-[#525252] hover:text-[#1a1a1a] hover:bg-black/5',
  danger: 'bg-red-500 text-white hover:bg-red-600 shadow-md shadow-red-500/20',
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
        rounded-lg font-semibold
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-[#537D96]/20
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
