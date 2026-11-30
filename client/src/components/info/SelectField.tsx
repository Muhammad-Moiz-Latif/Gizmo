import { useEffect, useId, useRef, useState } from "react"
import type { KeyboardEvent } from "react"
import { Check, ChevronDown } from "lucide-react"

/**
 * A designed replacement for the native select: a pill that opens a rounded list, the chosen
 * option marked in volt. Keyboard: arrows, Home/End, Enter/Space to choose, Escape to close.
 */
export function SelectField({
  id,
  value,
  options,
  placeholder,
  onChange,
  invalid,
  describedBy,
  className,
}: {
  id: string
  value: string
  options: string[]
  placeholder: string
  onChange: (value: string) => void
  invalid?: boolean
  describedBy?: string
  /** Classes for the closed pill (the page supplies the shared field look). */
  className: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  const openList = () => {
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }

  const choose = (option: string) => {
    onChange(option)
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault()
        if (!open) return openList()
        const step = e.key === "ArrowDown" ? 1 : -1
        setActive((i) => (i + step + options.length) % options.length)
        break
      }
      case "Home":
      case "End":
        if (open) {
          e.preventDefault()
          setActive(e.key === "Home" ? 0 : options.length - 1)
        }
        break
      case "Enter":
      case " ":
        e.preventDefault()
        if (open) choose(options[active])
        else openList()
        break
      case "Escape":
        if (open) {
          e.preventDefault()
          setOpen(false)
        }
        break
      case "Tab":
        setOpen(false)
        break
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`${className} flex cursor-pointer items-center justify-between gap-3 pr-4 text-left ${value ? "" : "text-black/60"}`}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown
          className={`h-[18px] w-[18px] shrink-0 text-black/60 transition-transform duration-200 ease-out-strong ${open ? "rotate-180" : ""}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <ul
        id={listId}
        role="listbox"
        aria-labelledby={id}
        aria-hidden={!open}
        className={`absolute left-0 right-0 top-full z-20 mt-2 origin-top rounded-[1.5rem] bg-white p-2 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.25)] ring-1 ring-black/10 transition-[opacity,transform,visibility] duration-150 ease-out-strong motion-reduce:transition-none ${
          open ? "visible scale-100 opacity-100" : "invisible scale-[0.97] opacity-0"
        }`}
      >
        {options.map((option, i) => {
          const selected = option === value
          return (
            <li
              key={option}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={selected}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(option)}
              className={`flex h-11 cursor-pointer items-center justify-between gap-3 rounded-full px-4 text-[15px] ${
                selected ? "bg-signal font-semibold text-black" : i === active ? "bg-black/[0.06] text-black" : "text-black/80"
              }`}
            >
              {option}
              {selected && <Check className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
