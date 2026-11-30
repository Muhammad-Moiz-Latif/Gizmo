import { useParams } from "react-router-dom"

/** Guests live under /dashboard, signed-in users under /dashboard/:UserId. */
export function useBasePath() {
  const { UserId } = useParams()
  return UserId === undefined ? "/dashboard" : `/dashboard/${UserId}`
}
