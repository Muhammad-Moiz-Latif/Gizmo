import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import type { AppDispatch, RootState } from "../state/store";
import { addToCartAsync, updateCartAsync } from "../state/features/cartSlice";
import { addToWishlistAsync, deleteFromWishListAsync } from "../state/features/wishSlice";
import {
  addCartItemtoLocalStorage,
  updateLocalCart,
  updateLocalCartItem,
} from "../state/features/localcartSlice";
import {
  addtoLocalStorage,
  removefromLocalStorage,
  updateLocalStorage,
} from "../state/features/localwishSlice";

/**
 * Cart and wishlist actions for the storefront. Handles both signed-in users
 * (server-backed, /dashboard/:UserId) and guests (local storage).
 */
export function useCartWishlist() {
  const { UserId } = useParams();
  const dispatch = useDispatch<AppDispatch>();

  const wishlist = useSelector((state: RootState) => state.wishList.list);
  const localWishList = useSelector((state: RootState) => state.localWishList.list);
  const cart = useSelector((state: RootState) => state.cart.list);
  const localCart = useSelector((state: RootState) => state.localCart.list);

  const isWishlisted = useCallback(
    (deviceId: string) => (UserId === undefined ? localWishList : wishlist).includes(deviceId),
    [UserId, localWishList, wishlist]
  );

  const toggleWishlist = useCallback(
    (deviceId: string) => {
      if (UserId === undefined) {
        dispatch(localWishList.includes(deviceId) ? removefromLocalStorage(deviceId) : addtoLocalStorage(deviceId));
        dispatch(updateLocalStorage());
      } else if (wishlist.includes(deviceId)) {
        dispatch(deleteFromWishListAsync({ productId: deviceId, UserId }));
      } else {
        dispatch(addToWishlistAsync({ productId: deviceId, UserId }));
      }
    },
    [UserId, dispatch, localWishList, wishlist]
  );

  /** Adds one unit of the device, or bumps its quantity if it is already in the cart. */
  const addToCart = useCallback(
    (deviceId: string) => {
      if (UserId === undefined) {
        const item = localCart.find((entry) => entry.deviceId === deviceId);
        if (item) {
          dispatch(updateLocalCartItem({ deviceId, quantity: item.quantity + 1 }));
        } else {
          dispatch(addCartItemtoLocalStorage({ deviceId }));
        }
        dispatch(updateLocalCart());
        toast.success(item ? "Cart updated" : "Item added to cart");
      } else {
        const item = cart.find((entry) => entry.DeviceId === deviceId);
        if (item) {
          dispatch(updateCartAsync({ UserId, Quantity: item.Quantity + 1, DeviceId: deviceId }));
        } else {
          dispatch(addToCartAsync({ UserId, Quantity: 1, DeviceId: deviceId }));
        }
        toast.success(item ? "Cart updated" : "Item added to cart");
      }
    },
    [UserId, cart, dispatch, localCart]
  );

  /** Units of this device currently in the bag (0 when absent). */
  const cartQuantity = useCallback(
    (deviceId: string) =>
      UserId === undefined
        ? localCart.find((entry) => entry.deviceId === deviceId)?.quantity ?? 0
        : cart.find((entry) => entry.DeviceId === deviceId)?.Quantity ?? 0,
    [UserId, cart, localCart]
  );

  return { isWishlisted, toggleWishlist, addToCart, cartQuantity };
}
