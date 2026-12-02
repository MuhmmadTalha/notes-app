"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

export function Toaster(props: ToasterProps) {
  const { resolvedTheme = "system" } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      toastOptions={{
        classNames: {
          toast: "!bg-card !text-card-foreground !border-border !rounded-md !shadow-md font-sans",
          description: "!text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}
