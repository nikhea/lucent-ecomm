"use client"

import { usePathname } from "next/navigation"
import { AssistantRuntimeProvider } from "@assistant-ui/react"
import { useChatRuntime, AssistantChatTransport } from "@assistant-ui/ai-sdk"
import { AssistantModal } from "@/components/assistant-ui/elements/assistant-modal"

const HIDDEN_ROUTES = ["/login", "/create-account", "/forgot-password", "/admin"]

export function CustomerAssistant() {
  const pathname = usePathname()
  const shouldHide = HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))
  if (shouldHide) return null

  return <CustomerAssistantInner />
}

function CustomerAssistantInner() {
  const runtime = useChatRuntime({
    transport: new AssistantChatTransport({
      api: "/api/chat",
    }),
  })

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <AssistantModal />
    </AssistantRuntimeProvider>
  )
}
