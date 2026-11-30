import { useState } from "react"
import type { ReactNode } from "react"
import type { UseFormRegisterReturn } from "react-hook-form"
import { Eye, EyeOff } from "lucide-react"

export const inputClass =
  "h-12 w-full rounded-full border-0 bg-white px-5 text-[15px] ring-1 ring-black/15 transition-shadow duration-150 ease-out-strong placeholder:text-black/60 focus:outline-none focus:ring-2 focus:ring-signal-ink aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-700"

/** A labelled field with its error underneath. The label is a real label, in plain sentence case. */
export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-black/70">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

/** A password input with a show/hide toggle (drawn icons, a real button). */
export function PasswordInput({
  id,
  registration,
  invalid,
  autoComplete,
  placeholder,
}: {
  id: string
  registration: UseFormRegisterReturn
  invalid?: boolean
  autoComplete: string
  placeholder?: string
}) {
  const [hidden, setHidden] = useState(true)
  return (
    <div className="relative">
      <input
        id={id}
        type={hidden ? "password" : "text"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        {...registration}
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setHidden((h) => !h)}
        aria-label={hidden ? "Show password" : "Hide password"}
        aria-pressed={!hidden}
        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-black/60 transition-colors duration-150 hover:bg-black/[0.06] hover:text-black"
      >
        {hidden ? <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" /> : <Eye className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />}
      </button>
    </div>
  )
}
