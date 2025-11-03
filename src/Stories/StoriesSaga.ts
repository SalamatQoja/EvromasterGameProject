// src/store/storesSaga.ts
import { call, put, takeLatest } from "redux-saga/effects";
import { createStoreApi, getFetchStoresApi } from "../Api/Api";
import { createStoreReq, createStoreSuccess, createStoreFail, fetchStoresSuccess, fetchStoresFail, fetchStoresReq } from "../Stories/StoriesSlice";
import type { SagaIterator } from "redux-saga";
import type { StoreResponse } from "./StoriesType";
import type { PayloadAction } from "@reduxjs/toolkit";
import { notify } from "../Notification/NotificationSlice";

function* handleCreateStore(action: PayloadAction<{name: string; address: string}>): SagaIterator {
    // console.log("storeSaga", action);
    try {
        const store: StoreResponse = yield call(createStoreApi, action.payload); // возможно cast needed
        // console.debug("storeSaga", store);
        yield put(createStoreSuccess(store));
        yield put(notify({
            message: `Магазин "${store.name}" создан (id:${store.id})`,
            variant: "success",
            options: { autoHideDuration: 4000 }
          }));
        yield put(fetchStoresReq({ page:1 }))
        console.log("storeSaga", store);
        // optional: navigate to stores list
        // yield call(navigate, "/stores");
    } catch (err: any) {
        const message = err?.body?.detail || err?.body || err?.message || "Create store failed";
        console.warn("storeError", message);
        yield put(createStoreFail(typeof message === "string" ? message : JSON.stringify(message)));
    }
}

function* handleFetchStore(action: PayloadAction<{ page?: number; page_size?: number; search?: string; } | undefined>): SagaIterator {
    try {
        const params = action.payload ?? { page: 1, page_size: 20 };
        const resp: any = yield call(getFetchStoresApi as any, params);
        yield put(fetchStoresSuccess(resp));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Fetch failed";
        yield put(fetchStoresFail(body));
        yield put(notify({ message: `Ошибка получения магазинов: ${String(body)}`, variant: "error" }));
    }
}


export default function* storesWatcher() {
    yield takeLatest(createStoreReq.type, handleCreateStore);
    yield takeLatest(fetchStoresReq.type, handleFetchStore);
}
