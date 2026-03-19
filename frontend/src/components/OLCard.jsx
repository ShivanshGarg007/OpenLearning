export default function OLCard({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`
        bg-white rounded-2xl border border-[#E5E1D6]
        shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]
        ${hover ? 'hover:shadow-[0_10px_30px_-5px_rgba(26,26,26,0.08)] hover:border-[#537D96]/20 transition-all duration-300' : ''}
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
