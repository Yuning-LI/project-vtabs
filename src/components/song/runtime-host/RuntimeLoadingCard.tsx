import type { AriaRole } from 'react'

type RuntimeLoadingCardProps = {
  title?: string
  description?: string
  role?: AriaRole
  ariaLive?: 'off' | 'polite' | 'assertive'
}

export function RuntimeLoadingCard({
  title = 'Loading sheet...',
  description = 'Fingering chart is loading...',
  role = 'status',
  ariaLive = 'polite'
}: RuntimeLoadingCardProps) {
  return (
    <div className="runtime-loading-card" role={role} aria-live={ariaLive}>
      <div className="runtime-loading-notes" aria-hidden="true">
        <span>🎶</span>
        <span>♪</span>
        <span>♫</span>
      </div>
      <p className="text-sm font-black uppercase tracking-[0.18em] text-stone-800">
        {title}
      </p>
      <p className="mt-2 text-sm leading-6 text-stone-700">
        {description}
      </p>
    </div>
  )
}
