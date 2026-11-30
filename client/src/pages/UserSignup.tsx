import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { ArrowUpRight } from "lucide-react"
import { api } from "@/utils/api"
import toast from "react-hot-toast"
import { motion } from "framer-motion"
import googleicon from "../assets/google.png"
import { Field, PasswordInput, inputClass } from "../components/auth/Field"

const signupSchema = z
  .object({
    username: z
      .string()
      .min(6, { message: "Username must be at least 6 characters long" })
      .max(35, { message: "Username should be 35 characters long at max" }),
    email: z.string().email({ message: "Please enter a valid email address" }),
    password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
    confirmpassword: z.string(),
  })
  .refine((data) => data.password === data.confirmpassword, {
    message: "Passwords don't match",
    path: ["confirmpassword"],
  })

type SignupFormData = z.infer<typeof signupSchema>

interface UserSignupProps {
  toggleForm: () => void
}

export function UserSignup({ toggleForm }: UserSignupProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SignupFormData>({ resolver: zodResolver(signupSchema) })

  const onSubmit = async (data: SignupFormData) => {
    setIsSubmitting(true)
    try {
      const response = await api.post(`/Signup`, data)
      if (response) {
        toast.success("Account created successfully! Log in to continue.")
        reset()
        toggleForm() // straight to the log-in form, with the account just made
      }
    } catch (error) {
      console.error("Form submission error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
    >
      <h2 className="text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
        Create your <span className="font-normal italic text-black/50">account.</span>
      </h2>
      <p className="mt-4 text-[15px] text-black/60">
        Already shopping with us?{" "}
        <button
          type="button"
          onClick={toggleForm}
          className="font-semibold text-black underline underline-offset-4 transition-colors duration-150 hover:text-signal-ink"
        >
          Log in
        </button>
      </p>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field id="signup-username" label="Username" error={errors.username?.message}>
          <input
            id="signup-username"
            type="text"
            autoComplete="username"
            placeholder="At least 6 characters"
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? "signup-username-error" : undefined}
            {...register("username")}
            className={inputClass}
          />
        </Field>

        <Field id="signup-email" label="Email" error={errors.email?.message}>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            {...register("email")}
            className={inputClass}
          />
        </Field>

        <Field id="signup-password" label="Password" error={errors.password?.message}>
          <PasswordInput id="signup-password" registration={register("password")} invalid={!!errors.password} autoComplete="new-password" placeholder="At least 6 characters" />
        </Field>

        <Field id="signup-confirm" label="Confirm password" error={errors.confirmpassword?.message}>
          <PasswordInput id="signup-confirm" registration={register("confirmpassword")} invalid={!!errors.confirmpassword} autoComplete="new-password" placeholder="Repeat your password" />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="group mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-signal text-base font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-signal disabled:[@media(hover:hover)]:hover:text-black"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/25 border-t-black" aria-hidden="true" />
              Creating account
            </>
          ) : (
            <>
              Create account
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </>
          )}
        </button>

        <div className="flex items-center gap-3 pt-1" aria-hidden="true">
          <div className="h-px flex-1 bg-black/15" />
          <span className="text-sm text-black/60">or</span>
          <div className="h-px flex-1 bg-black/15" />
        </div>

        <button
          type="button"
          onClick={() => (window.location.href = `${import.meta.env.VITE_PUBLIC_API_URL}/auth/google`)}
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full text-[15px] font-semibold ring-1 ring-inset ring-black/15 transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black/[0.04]"
        >
          <img src={googleicon} className="h-[18px] w-[18px]" alt="" />
          Continue with Google
        </button>
      </form>
    </motion.div>
  )
}
