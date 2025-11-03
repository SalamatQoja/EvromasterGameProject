// // src/store/authSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface GetCurrentProfile {
    id: number;
    phone_number: string;
    full_name: string | null;
    role: string;
    store: { id?: number | null; name: string; address: string };
}

export interface AuthState {
    access: string | null;
    refresh: string | null;
    user: GetCurrentProfile | null;
    loading: boolean;
    error?: string | null;
    initialized: boolean;
}

function safeParseUser(raw: string | null): GetCurrentProfile | null {
    if (!raw) return null;
    try {
        return JSON.parse(raw) as GetCurrentProfile;
    } catch {
        return null;
    }
}

const initialState: AuthState = {
    access: localStorage.getItem("accessToken"),
    refresh: localStorage.getItem("refreshToken"),
    user: safeParseUser(localStorage.getItem("user")),
    loading: false,
    error: null,
    initialized: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginReq(state, _action: PayloadAction<{ phone_number: string; password: string }>) {
            state.loading = true;
            state.error = null;
        },
        loginSuccess(state, action: PayloadAction<{ access: string; refresh: string; user?: GetCurrentProfile | null }>) {
            state.loading = false;
            state.access = action.payload.access;
            state.refresh = action.payload.refresh;
            state.user = action.payload.user ?? state.user;
            state.error = null;
     
        },
        loginFail(state, action: PayloadAction<string>) {
            state.loading = false;
            state.error = action.payload;
        },

        refreshReq(state, _action: PayloadAction<string | undefined>) {
            state.loading = true;
            state.error = null;
        },
        refreshSuccess(state, action: PayloadAction<{ access: string; refresh?: string; user?: GetCurrentProfile | null }>) {
            state.loading = false;
            state.access = action.payload.access ?? state.access;
            state.refresh = action.payload.refresh ?? state.refresh;
            state.user = action.payload.user ?? state.user;
            state.error = null;
            state.initialized = true;
        },
        refreshFail(state, action: PayloadAction<string | undefined>) {
            state.loading = false;
            state.access = null;
            state.refresh = null;
            state.user = null;
            state.error = action.payload ?? "Session expired";
        },

        fetchProfileRequest(state) {
            state.loading = true;
            state.error = null;
        },
        fetchProfileSuccess(state, action: PayloadAction<GetCurrentProfile | null>) {
            state.loading = false;
            state.user = action.payload;
            state.error = null;
            state.initialized = true;
            // try { localStorage.setItem("user", JSON.stringify(action.payload)); } catch (e) { /* noop */ }
        },
        fetchProfileFailure(state, action: PayloadAction<string>) {
            state.loading = false;
            state.error = action.payload;
        },


        logout(state) {
            state.access = null;
            state.refresh = null;
            state.user = null;
            state.loading = false;
            state.error = null;
            try {
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                localStorage.removeItem("user");
            } catch (e) { }
        },

    },
});

export const {
    loginReq,
    loginSuccess,
    loginFail,
    refreshReq,
    refreshSuccess,
    refreshFail,
    fetchProfileFailure,
    fetchProfileRequest,
    fetchProfileSuccess,
    logout,
} = authSlice.actions;

export default authSlice.reducer;

// selectors
export const selectAuth = (s: any) => s.auth ?? s.Authorzitation ?? s;
export const selectUser = (s: any) => (s.auth ?? s.Authorzitation ?? s).user;
export const selectLoading = (s: any) => (s.auth ?? s.Authorzitation ?? s).loading;
export const selectError = (s: any) => (s.auth ?? s.Authorzitation ?? s).error;
export const selectInitialized = (s: any) => (s.auth ?? s.Authorzitation ?? s).initialized ?? false;


