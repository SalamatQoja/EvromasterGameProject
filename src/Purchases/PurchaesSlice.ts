import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PurchasesResponse, PurchasesListResponse, CreatePurchasesPayload } from "../Purchases/CreatePurchaseType";

interface PurchasesState {
    PurchasesItems: PurchasesResponse[];
    count: number;
    next: string | null;
    previous: string | null;
    page: number;
    pageSize: number;
    total: number;
    loading: boolean;
    error?: any | null;
}

const initialState: PurchasesState = {
    PurchasesItems: [],
    count: 0,
    next: null,
    previous: null,
    page: 1,
    pageSize: 20,
    total: 0,
    loading: false,
    error: null,
};

const purchasesSlice = createSlice({
    name: "purchases",
    initialState,
    reducers: {
        fetchPurchasesReq(state, _action: PayloadAction<{ page?: number; page_size?: number; store?: number; client?: string } | undefined>) {
            state.loading = true; state.error = null;
        },
        fetchPurchasesSuccess(state, action: PayloadAction<PurchasesListResponse>) {
            state.loading = false;
            state.PurchasesItems = action.payload.results ?? [];
            state.count = action.payload.count ?? 0;
            state.next = action.payload.next ?? null;
            state.previous = action.payload.previous ?? null;
            state.total = action.payload.count ?? 0;
        },
        fetchPurchasesFail(state, action: PayloadAction<any>) { state.loading = false; state.error = action.payload; },

        createPurchaseReq(state, _action: PayloadAction<CreatePurchasesPayload>) {
            state.loading = true;
            state.error = null;
        },
        createPurchaseSuccess(state, action: PayloadAction<PurchasesResponse>) {
            state.loading = false;
            state.PurchasesItems.unshift(action.payload);
            state.count = (state.count || 0) + 1;
        },
        createPurchaseFail(state, action: PayloadAction<any>) { state.loading = false; state.error = action.payload; },

        setPurchasesPage(state, action: PayloadAction<number>) { state.page = action.payload; },
        setPurchasesPageSize(state, action: PayloadAction<number>) { state.pageSize = action.payload; },
    }
});

export const {
    fetchPurchasesReq, fetchPurchasesSuccess, fetchPurchasesFail,
    createPurchaseReq, createPurchaseSuccess, createPurchaseFail,
    setPurchasesPage, setPurchasesPageSize
} = purchasesSlice.actions;
export default purchasesSlice.reducer;
