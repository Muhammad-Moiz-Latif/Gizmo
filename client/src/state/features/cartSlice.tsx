import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "@/utils/api";

interface CartItem {
    DeviceId: string,
    Quantity: number
}

interface CartState {
    list: CartItem[]
}

const initialState: CartState = {
    list: [],
};

export const setCartAsync = createAsyncThunk(
    'Cart/Set', async ({ UserId }: { UserId: string }, { dispatch }) => {
        const response = await api.get(`/UserDashboard/${UserId}/Cart/Set`);
        if (response && response.data.Cart) {
            dispatch(setCart(response.data.Cart));
        }
    }
)
export const addToCartAsync = createAsyncThunk(
    "Cart/Add", async ({ UserId, Quantity, DeviceId }: { UserId: string, Quantity: number, DeviceId: string }, { dispatch }) => {
        const response = await api.post(`/UserDashboard/${UserId}/Cart/Add`, { Quantity, DeviceId });
        if (response && response.data) {
            dispatch(addToCart(response.data));
        }
    }
)

export const RemoveFromCartAsync = createAsyncThunk(
    "Cart/Remove", async ({ UserId, DeviceId }: { UserId: string, DeviceId: string }, { dispatch }) => {
        const response = await api.post(`/UserDashboard/${UserId}/Cart/Remove`, { DeviceId });
        if (response && response.data) {
            dispatch(removeFromCart(response.data.newCart));
        }
    }
)

export const updateCartAsync = createAsyncThunk(
    'Cart/Update', async ({ UserId, DeviceId, Quantity }: { UserId: string, DeviceId: string, Quantity: number }, { dispatch }) => {
        const response = await api.post(`/UserDashboard/${UserId}/Cart/Update`, { DeviceId, Quantity });
        if (response && response.data) {
            dispatch(updateCart(response.data))
        }
    }
)

export const clearCartAsync = createAsyncThunk(
    'Cart/Clear', async ({ UserId }: { UserId: string }, { dispatch }) => {
        const response = await api.post(`/UserDashboard/${UserId}/Cart/Clear`);
        if (response) {
            dispatch(updateCart([]));
        }
    }
)



const cartSlice = createSlice({
    name: "Cart",
    initialState,
    reducers: {
        setCart: (state, action) => {
            if (action.payload && action.payload.length > 0 && !action.payload[0].DeviceName) {
                state.list = action.payload
            }
        },

        //add to wishlist
        addToCart: (state, action) => {
            const newItem = action.payload; // Should be { DeviceId, Quantity }
            const exists = state.list.find((item) => item.DeviceId === newItem.DeviceId);
            if (!exists) {
                state.list.push(newItem);
            }
        },


        //remove from Cart
        removeFromCart: (state, action) => {
            state.list = action.payload;
        },

        updateCart: (state, action) => {
            state.list = action.payload;
        }



    }
});

export const { setCart, addToCart, removeFromCart, updateCart } = cartSlice.actions;
export default cartSlice.reducer;