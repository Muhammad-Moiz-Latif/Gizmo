import type { RootState } from "@/state/store"

type Device = RootState["device"]["devices"][number]

/** The device featured as Deal of the Day (the first in the catalogue, as before). */
export function pickDealDevice(devices: unknown): Device | undefined {
  return Array.isArray(devices) ? (devices as Device[])[0] : undefined
}
