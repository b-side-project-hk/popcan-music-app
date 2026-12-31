import { cn } from "@workspace/ui/lib/utils"

// A title on one line. If it does not fit, it rolls again and again while the
// mouse is over the parent with the "group/title" class.
function RollingTitle({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <p className={cn("@container overflow-hidden", className)}>
      <span
        data-title={children}
        className="block truncate group-hover/title:title-roll"
      >
        {children}
      </span>
    </p>
  )
}

export { RollingTitle }
