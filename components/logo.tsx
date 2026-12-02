import Link from "next/link"
import { cn } from "@/lib/utils"

/** Wordmark: a tiny index card + serif name. */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" className="shrink-0">
        <rect x="0.75" y="0.75" width="20.5" height="14.5" rx="1.5" className="fill-card stroke-foreground/70" strokeWidth="1.5" />
        <line x1="3" y1="5" x2="19" y2="5" className="stroke-primary" strokeWidth="1.5" />
        <line x1="3" y1="8.5" x2="19" y2="8.5" className="stroke-rule" strokeWidth="1" />
        <line x1="3" y1="11.5" x2="14" y2="11.5" className="stroke-rule" strokeWidth="1" />
      </svg>
      <span className="font-serif text-xl font-medium tracking-tight">QuickNotes</span>
    </Link>
  )
}
