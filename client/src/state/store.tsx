import { configureStore } from "@reduxjs/toolkit";
import categoryReducer from './features/categoriesSlice';
import deviceReducer from './features/devicesSlice';
import wishListReducer from "./features/wishSlice";
import cartReducer from './features/cartSlice';
import localWishlist from './features/localwishSlice';
import localCart from './features/localcartSlice';
import {
    GUEST_CART_KEY,
    GUEST_WISHLIST_KEY,
    loadGuestCart,
    loadGuestWishlist,
    saveGuestData,
} from "../utils/guestStorage";

export const store = configureStore({
    reducer: {
        category : categoryReducer,
        device: deviceReducer,
        wishList: wishListReducer,
        localWishList: localWishlist,
        localCart: localCart,
        cart: cartReducer,
    },
    // Guest cart/wishlist survive reloads: loaded here, before the first render.
    preloadedState: {
        localCart: { list: loadGuestCart() },
        localWishList: { list: loadGuestWishlist() },
    },
});

// ...and saved whenever either list actually changes.
let savedCart = store.getState().localCart.list;
let savedWishlist = store.getState().localWishList.list;
store.subscribe(() => {
    const { localCart, localWishList } = store.getState();
    if (localCart.list !== savedCart) {
        savedCart = localCart.list;
        saveGuestData(GUEST_CART_KEY, savedCart);
    }
    if (localWishList.list !== savedWishlist) {
        savedWishlist = localWishList.list;
        saveGuestData(GUEST_WISHLIST_KEY, savedWishlist);
    }
});

// Infer the RootState and AppDispatch types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
