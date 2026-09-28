"use client"

import { useState } from "react"
import { BotIcon, ChevronDownIcon } from "lucide-react"
import { useAuiEvent } from "@assistant-ui/react"
import { Thread } from "@/components/assistant-ui/elements/thread.aui"
import { cn } from "@/utilities/cn"

type AssistantModalProps = {
  className?: string
}

export function AssistantModal({ className }: AssistantModalProps) {
  const [open, setOpen] = useState(false)

  useAuiEvent("thread.runStart", () => setOpen(true))

  return (
    <>
      <div
        className={cn(
          "aui-modal-anchor fixed end-4 bottom-4 z-50 flex size-11 items-center justify-center",
          className,
        )}
      >
        <button
          type="button"
          aria-label={open ? "Close Assistant" : "Open Assistant"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="aui-modal-button bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 flex size-11 items-center justify-center rounded-full transition-colors"
        >
          <span className="relative grid size-6 place-items-center">
            <BotIcon
              className={cn(
                "absolute size-6 transition-all duration-200",
                open ? "scale-0 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
              )}
            />
            <ChevronDownIcon
              className={cn(
                "absolute size-6 transition-all duration-200",
                open ? "scale-100 rotate-0 opacity-100" : "scale-0 -rotate-90 opacity-0",
              )}
            />
          </span>
        </button>
      </div>

      {open ? (
        <div className="aui-modal-content fixed end-4 bottom-[4.25rem] z-50 flex h-[min(36rem,calc(100dvh-6rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Thread />
        </div>
      ) : null}
    </>
  )
}
