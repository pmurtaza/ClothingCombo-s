import type { ReactNode } from 'react'

/** Page header used by every section: optional colour stripe, small kicker, big serif title. */
export function PageHead({ kicker, title, children, colors }: { kicker: string; title: string; children?: ReactNode; colors?: string[] }) {
  return (
    <header className="border-b">
      {colors && (
        <div className="flex h-3" aria-hidden="true">
          {colors.map((c, i) => (
            <span key={i} className="flex-1" style={{ background: c }} />
          ))}
        </div>
      )}
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8 sm:py-12">
        <p className="text-sm font-medium text-primary">{kicker}</p>
        <h1 className="font-display mt-2 text-[40px] font-bold leading-[1.02] sm:text-[60px]">{title}</h1>
        {children}
      </div>
    </header>
  )
}

/** Light figure tile. `svg` is a complete <svg> string with viewBox 0 0 160 384. Stays light in dark theme on purpose. */
export function Stage({ svg, className = '', label }: { svg: string; className?: string; label?: string }) {
  return <div className={`stage ${className}`} role={label ? 'img' : undefined} aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
}
