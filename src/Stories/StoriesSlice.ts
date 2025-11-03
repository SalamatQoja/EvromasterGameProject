import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { StoreResponse } from "../Stories/StoriesType";

interface StoresState {
    storeItems: StoreResponse[];
    count: number;
    next: string | null;
    previous: string | null;
    page: number;
    pageSize: number;
    loading: boolean;
    error?: any | null;
}

const initialState: StoresState = {
    storeItems: [],
    count: 0,
    next: null,
    previous: null,
    page: 1,
    pageSize: 20,
    loading: false,
    error: null
};

const storesSlice = createSlice({
    name: "stores",
    initialState,
    reducers: {
        fetchStoresReq(state, _action: PayloadAction<{ page?: number; page_size?: number; search?: string; } | undefined>) {
            state.loading = true;
            state.error = null;
        },
        fetchStoresSuccess(state, action: PayloadAction<{
            previous: string | null;
            next: string | null; count: number; results: StoreResponse[]
        }>) {
            state.loading = false;
            state.storeItems = action.payload.results;
            state.count = action.payload.count;
            state.next = action.payload.next;
            state.previous = action.payload.previous;
            state.error = null;
        },
        fetchStoresFail(state, action: PayloadAction<any>) {
            state.loading = false;
            state.error = action.payload;
        },

        createStoreReq(state, _action: PayloadAction<{ name: string; address: string }>) {
            state.loading = true;
            state.error = null;
        },
        createStoreSuccess(state, action: PayloadAction<StoreResponse>) {
            state.loading = false;
            // добавить в начало списка (чтобы сразу отображалось)
            state.storeItems.unshift(action.payload);
            state.count = (state.count || 0) + 1;
            state.error = null;
        },
        createStoreFail(state, action: PayloadAction<any>) {
            state.loading = false;
            state.error = action.payload;
        },
        setStoresPage(state, action: PayloadAction<number>) { state.page = action.payload; },
        setStoresPageSize(state, action: PayloadAction<number>) { state.pageSize = action.payload; },
    }
});

export const { fetchStoresReq, fetchStoresSuccess, fetchStoresFail, createStoreReq, createStoreSuccess, createStoreFail,
    setStoresPage, setStoresPageSize
} = storesSlice.actions;
export default storesSlice.reducer;
