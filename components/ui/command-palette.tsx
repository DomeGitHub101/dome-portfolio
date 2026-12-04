"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { LiquidGlass } from "@/components/ui/liquid-glass"
import { Search, CornerDownLeft, X } from "lucide-react"

export interface CommandItem {
  id: string
  group: "Navigate" | "Projects" | "Actions"
  label: string
  hint?: string
  keywords?: string
  icon: React.ComponentType<{ size?: number; "aria-hidden"?: boolean | "true" | "false" }>
  onSelect: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  commands: CommandItem[]
}

export function CommandPalette({ open, onClose, commands }: CommandPaletteProps) {
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.hint && c.hint.toLowerCase().includes(q)) ||
        (c.keywords && c.keywords.toLowerCase().includes(q)) ||
        c.group.toLowerCase().includes(q),
    )
  }, [commands, query])

  useEffect(() => {
    if (!open) {
      setQuery("")
      setActiveIndex(0)
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.setTimeout(() => inputRef.current?.focus(), 10)
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault()
        const cmd = filtered[activeIndex]
        onClose()
        cmd.onSelect()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, filtered, activeIndex, onClose])

  if (!open) return null

  const groups: CommandItem["group"][] = ["Actions", "Projects", "Navigate"]

  return (
    <div
      className="modal-backdrop cmd-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="cmd-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
      >
        <LiquidGlass variant="card" disableRefraction />

        <div className="cmd-input-row">
          <Search size={17} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to project, run ELT pipeline, toggle lens or theme..."
            aria-label="Search commands"
          />
          <button
            type="button"
            className="cmd-close-btn"
            aria-label="Close command palette"
            onClick={onClose}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="cmd-list" role="listbox" aria-label="Available commands">
          {filtered.length === 0 ? (
            <div className="cmd-empty">No matching commands for “{query}”.</div>
          ) : (
            groups.map((group) => {
              const items = filtered.filter((c) => c.group === group)
              if (items.length === 0) return null
              return (
                <div key={group} className="cmd-group">
                  <div className="cmd-group-label">{group}</div>
                  {items.map((item) => {
                    const globalIdx = filtered.indexOf(item)
                    const isSelected = globalIdx === activeIndex
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={"cmd-item" + (isSelected ? " is-selected" : "")}
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={() => {
                          onClose()
                          item.onSelect()
                        }}
                      >
                        <Icon size={15} aria-hidden="true" />
                        <span className="cmd-item-label">{item.label}</span>
                        {item.hint && <span className="cmd-item-hint">{item.hint}</span>}
                        {isSelected && <CornerDownLeft size={13} aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Execute</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  )
}

export default CommandPalette
