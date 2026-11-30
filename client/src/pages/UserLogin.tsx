import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { ArrowUpRight } from "lucide-react"
import { api } from "@/utils/api"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import toast from "react-hot-toast"
import googleicon from "../assets/google.png"
import { Field, PasswordInput, inputClass } from "../components/auth/Field"

const loginSchema = z.object({
  username: z.string().min(1, { message: "Username is required" }),
  password: z.string().min(1, { message: "Password is required" }),
})

type LoginFormData = z.infer<typeof loginSchema>

interface UserLoginProps {
  toggleForm: () => void
}

export function UserLogin({ toggleForm }: UserLoginProps) {
  const navigate = useNavigate()
  const [incorrectData, setIncorrectData] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true)
    setIncorrectData(false)
    try {
      const response = await api.post(`/UserLogin`, data, { withCredentials: true })
      if (response.data.user) {
        reset()
        toast.success("Logged in successfully!", { position: "top-center" })
        setTimeout(() => {
          navigate(`/dashboard/${response.data.user.id}`)
        }, 900)
      } else {
        setIncorrectData(true)
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error("Form submission error:", error)
      setIncorrectData(true)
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
        Welcome <span className="font-normal italic text-black/50">back.</span>
      </h2>
      <p className="mt-4 text-[15px] text-black/60">
        New to Gizmo?{" "}
        <button
          type="button"
          onClick={toggleForm}
          className="font-semibold text-black underline underline-offset-4 transition-colors duration-150 hover:text-signal-ink"
        >
          Create an account
        </button>
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field id="username" label="Username" error={errors.username?.message}>
          <input
            id="username"
            type="text"
            autoComplete="username"
            placeholder="Your username"
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? "username-error" : undefined}
            {...register("username")}
            className={inputClass}
          />
        </Field>

        <Field id="password" label="Password" error={errors.password?.message}>
          <PasswordInput id="password" registration={register("password")} invalid={!!errors.password} autoComplete="current-password" placeholder="Your password" />
        </Field>

        {incorrectData && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[14px] font-medium text-red-800">
            That username or password isn&rsquo;t right. Try again.
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex h-14 w-full items-center justify-center gap-2 rounded-full bg-signal text-base font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white disabled:[@media(hover:hover)]:hover:bg-signal disabled:[@media(hover:hover)]:hover:text-black"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/25 border-t-black" aria-hidden="true" />
              Logging in
            </>
          ) : (
            <>
              Log in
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
