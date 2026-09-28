"use client"

import { CheckIcon, LoaderIcon } from "lucide-react"
import { cn } from "@/utilities/cn"

export type SubagentItem = { name: string; model: string }

type SubagentListProps = {
  agents: readonly SubagentItem[]
  completedCount: number
  progress: readonly number[]
  showSummary: boolean
  summaryAgent: SubagentItem
  className?: string
}

function clamp(n: number) {
  if (typeof n !== "number" || Number.isNaN(n)) return 0
  return Math.max(0, Math.min(100, n))
}

export function SubagentList({
  agents,
  completedCount,
  progress,
  showSummary,
  summaryAgent,
  className,
}: SubagentListProps) {
  const hasAgents = agents.length > 0
  if (!hasAgents && !showSummary) return null

  return (
    <div
      data-slot="subagent-list"
      className={cn("flex min-h-10 flex-col gap-2 py-2", className)}
    >
      {agents.map((agent, i) => {
        const done = i < completedCount
        const pct = clamp(progress[i] ?? (done ? 100 : 0))
        return (
          <div
            key={`${agent.name}-${i}`}
            className="bg-card border-border/60 flex items-center gap-3 rounded-xl border px-3 py-2.5"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted">
              {done ? (
                <CheckIcon className="size-3.5 text-foreground" />
              ) : (
                <LoaderIcon className="size-3.5 animate-spin text-muted-foreground [animation-duration:0.7s]" />
              )}
            </span>
            <span className="flex-1 truncate text-sm font-medium">{agent.name}</span>
            <span
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${agent.name} progress`}
              className="bg-muted relative h-1.5 w-16 shrink-0 overflow-hidden rounded-full"
            >
              <span
                className="absolute inset-y-0 left-0 bg-foreground transition-[width] duration-300"
                style={{ width: `${pct}%` }}
              />
            </span>
          </div>
        )
      })}
      {showSummary ? (
        <div className="bg-card border-border/60 flex items-center gap-3 rounded-xl border px-3 py-2.5">
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted">
            <LoaderIcon className="size-3.5 animate-spin text-muted-foreground [animation-duration:0.7s]" />
          </span>
          <span className="flex-1 truncate text-sm font-medium">{summaryAgent.name}</span>
          <span
            role="progressbar"
            aria-label={`${summaryAgent.name} progress`}
            className="bg-muted relative h-1.5 w-16 shrink-0 overflow-hidden rounded-full"
          >
            <span className="absolute inset-0 animate-[shimmer_1.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
          </span>
        </div>
      ) : null}
    </div>
  )
}
