import { createSlice } from "@reduxjs/toolkit";

// The guest wishlist is persisted to localStorage by the store subscriber (state/store.tsx).
// Reducers stay pure.

interface WishListState {
    list : string[];
};

const initialState : WishListState = {
    list: []
};

const wishSlice = createSlice({
    name: "wish",
    initialState,
    reducers: {
        addtoLocalStorage(state ,action ){
            const productId = action.payload;
            if(!state.list.includes(productId)){
                state.list.push(action.payload);
            }
        },

        removefromLocalStorage(state, action){
            const productId = action.payload;
            state.list = state.list.filter((item:string)=>item != productId);
        },

        // Kept so existing call sites keep working; saving now happens automatically.
        updateLocalStorage(){}
    }
});

export const {addtoLocalStorage , removefromLocalStorage, updateLocalStorage} = wishSlice.actions;
export default wishSlice.reducer;
