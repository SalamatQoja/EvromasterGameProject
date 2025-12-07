import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ClientResponse, ClientsListResponse, CreateclientPayload, ClearBonusesPayload, ClearBonusesResponse } from "../Clients/CreatyeClienType";

interface ClientsState {
    client: ClientResponse[];
    count: number;
    next: string | null;
    previous: string | null;
    page: number;
    pageSize: number;
    loading: boolean;
    error?: any | null;
    lastClearResult?: any | null;
}

const initialState: ClientsState = {
    client: [],
    count: 0,
    next: null,
    previous: null,
    page: 1,
    pageSize: 20,
    loading: false,
    error: null,
    lastClearResult: null,
};

const clientsSlice = createSlice({
    name: "clients",
    initialState,
    reducers: {
        fetchClientsReq(state, _action: PayloadAction<{ page?: number; page_size?: number; search?: string } | undefined>) {
            state.loading = true;
            state.error = null;
        },
        fetchClientsSuccess(state, action: PayloadAction<ClientsListResponse>) {
            state.loading = false;
            state.client = action.payload.results;
            state.count = action.payload.count;
            state.next = action.payload.next;
            state.previous = action.payload.previous;
        },
        fetchClientsFail(state, action: PayloadAction<string | undefined>) {
            state.loading = false;
            state.error = action.payload;
        },

        createClientReq(state, _action: PayloadAction<CreateclientPayload>) {
            state.loading = true;
            state.error = null;
        },
        createClientSuccess(state, action: PayloadAction<ClientResponse>) {
            state.loading = false;
            const exists = state.client.some(c => c.id === action.payload.id);
            if (!exists) {
                state.client.unshift(action.payload);
                state.count = (state.count || 0) + 1;
            }
        },
        createClientFail(state, action: PayloadAction<any>) {
            state.loading = false;
            state.error = action.payload;
        },

        clearBonusesReq(state, _action: PayloadAction<ClearBonusesPayload>) {
            state.loading = true;
            state.error = null;
            state.lastClearResult = null;
        },
        clearBonusesSuccess(state, action: PayloadAction<ClearBonusesResponse | null>) {
            state.loading = false;
            state.lastClearResult = action.payload ?? null;
        },
        clearBonusesFail(state, action: PayloadAction<any>) {
            state.loading = false;
            state.error = action.payload;
        },

        // === DELETE ===
        deleteClientStart(state, _action: PayloadAction<number>) {
            state.loading = true;
            state.error = null;
        },
        deleteClientSuccess(state, _action: PayloadAction<number>) {
            state.loading = false;
            const id = _action.payload;
            state.client = state.client?.filter(c => c.id !== id) ?? [];
            state.count = Math.max(0, (state.count || 0) - 1);
        },
        deleteClientFailure(state, action: PayloadAction<string>) {
            state.loading = false;
            state.error = action.payload;
        },


        setClientsPage(state, action: PayloadAction<number>) { state.page = action.payload; },
        setClientsPageSize(state, action: PayloadAction<number>) { state.pageSize = action.payload; },
    }
});

export const {
    fetchClientsReq, fetchClientsSuccess, fetchClientsFail,
    createClientReq, createClientSuccess, createClientFail,
    clearBonusesReq, clearBonusesSuccess, clearBonusesFail,
    setClientsPage, setClientsPageSize, deleteClientStart, deleteClientSuccess, deleteClientFailure
} = clientsSlice.actions;
export default clientsSlice.reducer;
