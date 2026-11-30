"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { useNavigate, useParams } from "react-router-dom"
import { api, withRetry } from "@/utils/api"
import { jsPDF } from "jspdf"
import { useDispatch } from "react-redux"
import { motion } from "framer-motion"
import { Check, Receipt } from "lucide-react"
import { clearCartAsync } from "@/state/features/cartSlice"

const money = (value: number) => Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" })

export const SuccessTransaction = () => {
  const { UserId } = useParams()
  const { SessionId } = useParams()
  const [price, setPrice] = useState(0)
  const [created, setCreated] = useState("")
  const [refNo, setrefNo] = useState("")
  const [name, setName] = useState("")
  const [IsLoading, setIsLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  useEffect(() => {
    async function getData() {
      try {
        setIsLoading(true)
        // Stripe can redirect here a moment before its webhook has stored the transaction.
        const response = await withRetry(() => api.get(`/transactionData/${SessionId}`), { attempts: 4, baseDelayMs: 1500 })
        setPrice(response.data.data.price)
        setrefNo(response.data.data.TransactionId.substring(0, 8))
        setCreated(format(new Date(response.data.data.createdAt), "dd/MM/yyyy, HH:mm:ss"))
        setName(response.data.User.username)
      } catch (error) {
        console.error("Error fetching transaction data:", error)
        setFailed(true)
      } finally {
        setIsLoading(false)
      }
    }
    getData()
  }, [SessionId])

  // Function to generate and download a PDF receipt
  const downloadReceipt = () => {
    const doc = new jsPDF()

    doc.setFont("helvetica", "bold")
    doc.setFontSize(22)
    doc.text("Payment Receipt", 20, 20)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(14)
    doc.text(`Reference ID: ${refNo}`, 20, 40)
    doc.text(`Payment Time: ${created}`, 20, 50)
    doc.text(`Payment Method: Bank Transfer`, 20, 60)
    doc.text(`Sender Name: ${name}`, 20, 70)
    doc.text(`Total Payment: $${price}`, 20, 80)

    doc.save(`Receipt_${refNo}.pdf`)
  }

  function handleNavigation() {
    //@ts-expect-error clearCartAsync typing
    dispatch(clearCartAsync({ UserId }))
    navigate(`/dashboard/${UserId}`)
  }

  const frame = "flex min-h-screen items-center justify-center bg-[var(--paper)] px-4 py-12 font-display text-[var(--ink)]"
  const card = "w-full max-w-[34rem] rounded-[2rem] bg-white p-7 ring-1 ring-black/[0.06] sm:p-10"

  if (IsLoading) {
    return (
      <main className={frame} aria-busy="true">
        <div className={card}>
          <div className="animate-pulse motion-reduce:animate-none">
            <div className="h-14 w-14 rounded-full bg-black/[0.06]" />
            <div className="mt-6 h-12 w-3/4 rounded-full bg-black/[0.06]" />
            <div className="mt-8 h-16 w-1/2 rounded-full bg-black/[0.06]" />
            <div className="mt-8 space-y-4">
              <div className="h-5 rounded-full bg-black/[0.05]" />
              <div className="h-5 rounded-full bg-black/[0.05]" />
              <div className="h-5 rounded-full bg-black/[0.05]" />
            </div>
          </div>
        </div>
      </main>
    )
  }

  const rows = [
    { label: "Reference ID", value: refNo },
    { label: "Payment time", value: created },
    { label: "Payment method", value: "Bank transfer" },
    { label: "Sender name", value: name },
  ]

  return (
    <main className={frame}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className={card}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-signal ring-1 ring-black/15">
          <Check className="h-6 w-6" strokeWidth={2.5} aria-hidden="true" />
        </span>

        {failed ? (
          <>
            <h1 className="mt-6 text-balance text-[clamp(2rem,5vw,3rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              Payment received, <span className="font-normal italic text-black/50">receipt on its way.</span>
            </h1>
            <p className="mt-4 text-base leading-7 text-black/70">
              We couldn&rsquo;t load the receipt details just yet. Your payment went through; check your profile&rsquo;s
              transactions in a moment.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-6 text-balance text-[clamp(2.2rem,5.4vw,3.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              Payment <span className="font-normal italic text-black/50">successful.</span>
            </h1>

            <p className="mt-8 text-sm text-black/60">Total payment</p>
            <p className="mt-1 text-[clamp(2.75rem,8vw,4.5rem)] font-semibold leading-none tracking-[-0.045em]">{money(price)}</p>

            <dl className="mt-8">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-6 border-t border-black/15 py-3.5 last:border-b"
                >
                  <dt className="text-[15px] text-black/60">{row.label}</dt>
                  <dd className="min-w-0 truncate text-right text-[15px] font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleNavigation}
            className="flex h-14 flex-1 items-center justify-center rounded-full bg-signal text-base font-semibold text-black transition-[transform,background-color,color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black [@media(hover:hover)]:hover:text-white"
          >
            Continue shopping
          </button>
          {!failed && (
            <button
              type="button"
              onClick={downloadReceipt}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full text-base font-semibold ring-1 ring-inset ring-black/20 transition-[transform,background-color] duration-150 ease-out-strong active:scale-[0.97] [@media(hover:hover)]:hover:bg-black/[0.05]"
            >
              <Receipt className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Get receipt
            </button>
          )}
        </div>
      </motion.div>
    </main>
  )
}
