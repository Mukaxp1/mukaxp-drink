export function Mark({ size = 26 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap" style={{ fontSize: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.9} height={size * 0.9} aria-hidden>
        <path d="M13.5 1 4 13.5h6.5L9 23l11-13.5h-6.8z" fill="var(--color-bic)" />
      </svg>
      <span className="font-black uppercase leading-none tracking-tight" style={{ fontStretch: '72%' }}>
        MukaXP<span className="font-semibold" style={{ fontStretch: '100%' }}> drink</span>
      </span>
    </span>
  )
}
