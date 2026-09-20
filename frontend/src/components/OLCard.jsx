export default function OLCard({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`
        bg-[var(--color-surface-card)] rounded-[var(--rounded-xl)] border border-[var(--color-hairline)]
        shadow-sm hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)]
        ${hover ? 'hover:shadow-[0_10px_30px_-5px_rgba(26,26,26,0.08)] hover:border-[var(--color-ink)]/20 transition-all duration-300' : ''}
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
