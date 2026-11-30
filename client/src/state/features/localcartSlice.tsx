import { createSlice } from "@reduxjs/toolkit";
import type { GuestCartItem } from "../../utils/guestStorage";

// The guest cart is persisted to localStorage by the store subscriber (state/store.tsx).
// Reducers stay pure.

interface CartState {
    list: GuestCartItem[];
}

const initialState: CartState = {
    list: []
}

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addCartItemtoLocalStorage(state, action) {
            const { deviceId } = action.payload;
            if (!state.list.some((item) => item.deviceId === deviceId)) {
                state.list.push({ deviceId, quantity: 1 });
            }
        },

        removeCartItemfromLocalStorage(state, action) {
            state.list = state.list.filter((item) => item.deviceId !== action.payload.deviceId);
        },

        updateLocalCartItem(state, action) {
            const { deviceId, quantity } = action.payload;
            state.list = state.list.map((item) => item.deviceId === deviceId ? { ...item, quantity } : item)
        },

        clearLocalCart(state) {
            state.list = [];
        },

        // Kept so existing call sites keep working; saving now happens automatically.
        updateLocalCart() { },

    }
});

export const { addCartItemtoLocalStorage, removeCartItemfromLocalStorage, clearLocalCart, updateLocalCart, updateLocalCartItem } = cartSlice.actions;

export default cartSlice.reducer;
