"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { HelpCircle, Settings, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/layouts/theme-toggle"
import { config } from "@/product.config"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "sidebar-collapsed"

interface NavItem {
  label: string
  href: string
  icon?: React.ReactNode
}

// Empty — AI fills in product-specific nav items
const navItems: NavItem[] = []

interface AppSidebarProps {
  className?: string
}

export function AppSidebar({ className }: AppSidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === "true") setCollapsed(true)
  }, [])

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev
      localStorage.setItem(STORAGE_KEY, String(next))
      return next
    })
  }

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-border bg-muted/20 transition-all duration-200",
        collapsed ? "w-14" : "w-56",
        className
      )}
    >
      {/* Logo + collapse toggle */}
      <div className="flex h-14 items-center justify-between px-3 border-b border-border shrink-0">
        {!collapsed && (
          <Link href="/dashboard" className="font-semibold text-sm truncate">
            {config.name}
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(collapsed && "mx-auto")}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 p-2 flex-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              collapsed && "justify-center px-0"
            )}
            title={collapsed ? item.label : undefined}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className={cn("flex flex-col gap-1 p-2 border-t border-border", collapsed && "items-center")}>
        <ThemeToggle />
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
            collapsed && "justify-center px-0"
          )}
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
        <a
          href={`mailto:${config.supportEmail}`}
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
            collapsed && "justify-center px-0"
          )}
          title={collapsed ? "Help" : undefined}
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Help</span>}
        </a>
      </div>
    </aside>
  )
}
