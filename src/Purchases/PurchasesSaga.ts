import { call, put, takeLatest } from "redux-saga/effects";
import { getPurchasesApi, createPurchaseApi } from "../Api/Service";
import {
    fetchPurchasesReq, fetchPurchasesSuccess, fetchPurchasesFail,
    createPurchaseReq, createPurchaseSuccess, createPurchaseFail
} from "../Purchases/PurchaesSlice";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { SagaIterator } from "redux-saga";
import { fetchClientsReq } from "../Clients/ClientSlice";
import { notify } from "../Notification/NotificationSlice";

function* handleFetchPurchases(action: PayloadAction<{ page?: number; page_size?: number; store?: number; client?: string } | undefined>): SagaIterator {
    try {
        const params = action.payload ?? {};
        const resp: any = yield call(getPurchasesApi as any, params);
        yield put(fetchPurchasesSuccess(resp));
        console.log("PurchasefetchSaga", resp);
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Fetch purchases failed";
        yield put(fetchPurchasesFail(body));
    }
}

function* handleCreatePurchase(action: ReturnType<typeof createPurchaseReq>): SagaIterator {
    try {
        console.log("purchasessaga payload", action.payload);
        const payloadToSend = { ...action.payload };
        if (payloadToSend.store == null) delete payloadToSend.store; // ⚠️ защита от store: null

        const created: any = yield call(createPurchaseApi as any, payloadToSend);
        console.log("PurchaseSaga", created);
        yield put(createPurchaseSuccess(created));
        yield put(notify({ message: "Покупка успешно создана ✅", variant: "success",options: {autoHideDuration: 4000} }));

        yield put(fetchPurchasesReq({ page: 1, page_size: 20 }));
        yield put(fetchClientsReq({ page: 1, page_size: 20 }));

        console.log("PurchaseSaga success:", created);
        // optionally: update client summary or clients list -> dispatch fetchClientsReq
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Create purchase failed";
        yield put(createPurchaseFail(body));
        yield put(notify({ message: `Ошибка создания покупки: ${String(body)}`, variant: "error" }));
        console.error("PurchaseSaga error", err);
    }
}

export default function* purchasesWatcher() {
    yield takeLatest(fetchPurchasesReq.type, handleFetchPurchases);
    yield takeLatest(createPurchaseReq.type, handleCreatePurchase);
}
