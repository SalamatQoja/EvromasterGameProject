import { call, put, takeLatest } from "redux-saga/effects";
import {
    loginApi, refreshTokenApi, getCurrentProfileApi, logoutApi
} from "../Api/Api"; 
import {
    loginReq,
    loginSuccess,
    loginFail,
    refreshReq,
    refreshSuccess,
    refreshFail,
    logout, fetchProfileRequest, fetchProfileSuccess, fetchProfileFailure
} from "../Authorzitaion/AuthorSlice";
import type { SagaIterator } from "redux-saga";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { GetCurrentProfile, LoginPayload, LoginResponse, RefreshResponse } from "./AuthorType";

function persistTokensAndUser(data: { access?: string; refresh?: string; user?: any }) {
    try {
        if (data?.access) localStorage.setItem("accessToken", data.access);
        if (data?.refresh) localStorage.setItem("refreshToken", data.refresh);
        if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));
    } catch (e) {
        console.warn("persistTokensAndUser: localStorage failed", e);
    }
}

function removePersistedAuth() {
    try {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
    } catch (e) {
        console.warn("removePersistedAuth: localStorage failed", e);
    }

}

function* handleLogin(action: PayloadAction<LoginPayload>): SagaIterator {
    try {
        const data: LoginResponse = yield call(loginApi, action.payload);
        console.log("loginsaga", data);
        // persist tokens first (so other logic can read them if needed)
        persistTokensAndUser(data);

        // let user = data.user ?? null;

        let user: GetCurrentProfile | null = data.user ?? null;
        if (!user && data?.access) {
            try {
                // getProfileApi should accept access token or use stored token internally
                const profile: GetCurrentProfile = yield call(getCurrentProfileApi, data.access);
                console.log("loginsagaProfil", profile);
                user = profile;
                if (profile) {
                    localStorage.setItem("user", JSON.stringify(profile));
                }
            } catch (profileErr) {
                console.warn("profile fetch failed", profileErr);
            }
        }
        yield put(loginSuccess({ access: data.access, refresh: data.refresh, user }));
        if (user) {
            yield put(fetchProfileSuccess(user));
        } else {
            // this will trigger handleFetchProfile saga which sets initialized flag after attempt
            yield put(fetchProfileRequest());
        }
    } catch (err: any) {
        const msg = err?.body?.detail || err?.body || err?.message || "Login error";
        console.log("loginerror", msg);
        yield put(loginFail(typeof msg === "string" ? msg : JSON.stringify(msg)));
    }
}

function* handleRefresh(action: PayloadAction<string | undefined>): SagaIterator {
    try {
        const refreshToken = action.payload ?? localStorage.getItem("refreshToken");
        if (!refreshToken) throw new Error("No refresh token");

        const data: RefreshResponse = yield call(refreshTokenApi, refreshToken);
        console.log("refresh", refreshToken);
        persistTokensAndUser(data);

        // yield put(refreshSuccess(data));
        yield put(refreshSuccess({ access: data.access, refresh: data.refresh, user: data.user ?? undefined }));
        console.log("refreshSaga", data);
    } catch (err: any) {
        removePersistedAuth();
        const msg = err?.body?.detail || err?.message || "Refresh failed";
        yield put(refreshFail(typeof msg === "string" ? msg : undefined));
        // Dispatch logout to clear redux state and run handleLogout side-effects
        yield put(logout());
    }
}

function* handleFetchProfile(): SagaIterator {
    try {
        // getCurrentProfileApi использует access в localStorage если не передан
        const profile: GetCurrentProfile = yield call(getCurrentProfileApi);
        yield put(fetchProfileSuccess(profile));
        // localStorage.getItem("user", JSON.stringify(profile))
        try { localStorage.setItem("user", JSON.stringify(profile)); } catch (e) { /* noop */ }
    } catch (err: any) {
        const msg = err?.body ?? err?.message ?? "Fetch profile failed";
        yield put(fetchProfileFailure(typeof msg === "string" ? msg : JSON.stringify(msg)));
        // при ошибке профиля стоит очистить токены если получили 401
        if (err?.status === 401) {
            removePersistedAuth();  // функцию вы уже имеете
            yield put(logout());
        }
    }
}


function* handleLogout(): SagaIterator {
    try {
        const refreshToken: string | null = localStorage.getItem('refreshToken');
        if (refreshToken) {
            try {
                // ignore response details — server may invalidate token/cookie
                yield call(logoutApi, refreshToken);
            } catch (e) {
                // even if server call fails, we still proceed to clear local state
                console.warn('logoutApi failed', e);
            }
        }
    } finally {
        // always clear persisted auth
        removePersistedAuth();

    }
}



export default function* watchAuth(): SagaIterator {
    yield takeLatest(loginReq.type, handleLogin);
    yield takeLatest(refreshReq.type, handleRefresh);
    yield takeLatest(fetchProfileRequest.type, handleFetchProfile);
    yield takeLatest(logout.type, handleLogout);
}
