/**
 * Guest (not signed in) cart and wishlist persistence.
 * The Redux store loads these once on startup and saves them whenever they change
 * (see state/store.tsx), so individual components never have to remember to persist.
 */

export const GUEST_CART_KEY = "Cart";
export const GUEST_WISHLIST_KEY = "WishList";

export interface GuestCartItem {
  deviceId: string;
  quantity: number;
}

function readArray(key: string): unknown[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Corrupt JSON or storage unavailable (private mode): start empty.
    return [];
  }
}

export function loadGuestCart(): GuestCartItem[] {
  return readArray(GUEST_CART_KEY).filter(
    (item): item is GuestCartItem =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as GuestCartItem).deviceId === "string" &&
      Number.isInteger((item as GuestCartItem).quantity) &&
      (item as GuestCartItem).quantity > 0
  );
}

export function loadGuestWishlist(): string[] {
  return readArray(GUEST_WISHLIST_KEY).filter((id): id is string => typeof id === "string");
}

export function saveGuestData(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded / storage disabled: the in-memory state still works.
  }
}
