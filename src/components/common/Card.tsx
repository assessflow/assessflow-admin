import type { PropsWithChildren, ReactNode } from 'react'

type CardProps = PropsWithChildren<{
  title?: ReactNode
  className?: string
  footer?: ReactNode
}>

export function Card({ title, children, className, footer }: CardProps) {
  return (
    <div className={['rounded-lg border border-border bg-card p-4 shadow-sm', className ?? ''].join(' ')}>
      {title ? <div className="mb-3 text-sm font-semibold text-foreground">{title}</div> : null}
      <div>{children}</div>
      {footer ? <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">{footer}</div> : null}
    </div>
  )
}
