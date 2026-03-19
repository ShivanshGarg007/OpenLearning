import { forwardRef } from 'react';

const OLInput = forwardRef(({
  label,
  error,
  className = '',
  containerClassName = '',
  ...props
}, ref) => {
  return (
    <div className={containerClassName}>
      {label && (
        <label className="block text-[#1a1a1a] text-sm font-semibold mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={`
          w-full bg-[#F4F0E4] border border-[#E5E1D6] rounded-lg h-12 px-4
          text-[#1a1a1a] text-sm placeholder:text-[#525252]/50
          focus:ring-2 focus:ring-[#537D96]/20 focus:border-[#537D96]
          transition-all duration-200 outline-none
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-red-400 focus:ring-red-400/20 focus:border-red-400' : ''}
          ${className}
        `.trim()}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">error</span>
          {error}
        </p>
      )}
    </div>
  );
});

OLInput.displayName = 'OLInput';

export default OLInput;
