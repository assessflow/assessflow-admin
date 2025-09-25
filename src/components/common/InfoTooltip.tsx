import { Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

/**
 * InfoTooltip
 * Small reusable icon-button that shows a tooltip with explanatory text.
 * Intended to sit adjacent to labels/controls to provide inline help.
 */

/**
 * Props for InfoTooltip
 * - label: optional accessible label for the icon button
 * - description: the help text shown inside the tooltip (supports newlines)
 * - className: optional class overrides for the trigger button
 * - side: which side of the trigger to render the tooltip on
 */
type InfoTooltipProps = {
  label?: string
  description: string
  className?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
}

export function InfoTooltip({ label, description, className, side = 'top' }: InfoTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label ?? 'More info'} className={cn('inline-flex h-4 w-4 items-center justify-center text-muted-foreground hover:text-foreground', className)}>
          <Info className="h-3.5 w-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent side={side} className="max-w-64 whitespace-pre-line text-left">
        {description}
      </TooltipContent>
    </Tooltip>
  )
}

export default InfoTooltip
