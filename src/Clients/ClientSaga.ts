import { call, put, takeLatest } from "redux-saga/effects";
import { getClientApi, createClientsApi, clearBonusesApi, deleteClientApi } from "../Api/Service";
import {
    fetchClientsReq, fetchClientsSuccess, fetchClientsFail,
    createClientReq, createClientSuccess, createClientFail,
    clearBonusesReq, clearBonusesSuccess, clearBonusesFail,
    deleteClientStart,
    deleteClientSuccess,
    deleteClientFailure
} from "../Clients/ClientSlice";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { SagaIterator } from "redux-saga";
import { createPurchaseReq } from "../Purchases/PurchaesSlice";
import { notify } from "../Notification/NotificationSlice";

function extractIdFromCreated(created: any): number | undefined {
    if (!created) return undefined;
    if (typeof created.id === "number") return created.id;
    if (created?.data && typeof created.data.id === "number") return created.data.id;
    if (created?.result && typeof created.result.id === "number") return created.result.id;
    return undefined;
}

function* handleFetchClients(action: PayloadAction<{ page?: number; page_size?: number; search?: string } | undefined>): SagaIterator {
    try {
        // const params = action.payload ?? 1;
        const page = action.payload?.page ?? 1;
        const page_size = action.payload?.page_size ?? 20;
        const params: Record<string, any> = { page, page_size };
        if (action.payload?.search) params.search = action.payload!.search;

        const body: any = yield call(getClientApi as any, params);
        yield put(fetchClientsSuccess(body));
        console.log("clientFetchSaga", body);
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Fetch clients failed";
        yield put(fetchClientsFail(body));
    }
}

function* handleCreateClient(action: ReturnType<typeof createClientReq>): SagaIterator {
    try {
        const { full_name, phone_number, amount, store } = action.payload;


        const created: any = yield call(createClientsApi as any, { full_name, phone_number });
        // const client = created.data.id;
        const clientId: number | undefined = extractIdFromCreated(created);
        if (!clientId) {
            console.error("[clientsSaga] create client response has no id:", created);
            yield put(createClientFail("Create client returned no id"));
            return;
        }
        yield put(createClientSuccess(created));
        yield put(notify({
            message: `Клиент "${created.full_name}" создан (id:${created.id})`,
            variant: "success",
            options: { autoHideDuration: 4000 }
        }));
        yield put(fetchClientsReq({ page: 1 }))
        // yield put(createPurchaseReq({ client: clientId, store, amount }))
        // если у нас есть сумма и магазин — создаём покупку (если amount > 0)
        const amountNum = Number(amount);
        if (!Number.isNaN(amountNum) && amountNum > 0) {
            // Подставим store как есть (в payload передаётся store — убедитесь, что там number)
            yield put(createPurchaseReq({ client: clientId, store: store ?? null, amount: amountNum }));
        }

        // обновим список клиентов чтобы UI отобразил свежие данные
        yield put(fetchClientsReq({ page: 1, page_size: 20 }));
        console.log("[clientsSaga] client created:", created);
        // console.log("clientSaga", created);
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Create client failed";
        yield put(createClientFail(body));
    }
}

function* handleClearBonuses(action: ReturnType<typeof clearBonusesReq>): SagaIterator {
    try {
        const res: any = yield call(clearBonusesApi as any, action.payload);
        yield put(clearBonusesSuccess(res));
        yield put(notify({
            message: `Sbros "${res.store}" bonus (id:${res.bonuses_reset})`,
            variant: "success",
            options: { autoHideDuration: 4000 }
        }));
        console.log("clientBonus", res);
        // После успешного сброса — обновляем список клиентов (чтобы отобразить новые бонусы)
        yield put(fetchClientsReq({ page: 1, page_size: 20 }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Clear bonuses failed";
        yield put(clearBonusesFail(body));
        yield put(notify({ message: `Ошибка сброса бонусов: ${String(body)}`, variant: "error" }));
        // console.error("[clientsSaga] clearBonuses error:", err);
    }
}

function* handleDeleteClient(action: PayloadAction<number>): SagaIterator {
    const id: number = Number(action.payload);
    if (!id) {
        yield put(deleteClientFailure("Invalid id"));
        return;
    }
    try {
        // const clientId: number = action.payload;
        yield call(deleteClientApi, id);
        yield put(deleteClientSuccess(id));
        yield put(notify({ message: `Клиент #${id} удалён`, variant: "success", options: { autoHideDuration: 4000 } }));
        // обновим список
        yield put(fetchClientsReq({ page: 1, page_size: 20 }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Delete client failed";
        yield put(deleteClientFailure(body));
        yield put(notify({ message: `Ошибка удаления клиента: ${String(body)}`, variant: "error" }));
    }
}


export default function* clientsWatcher() {
    yield takeLatest(fetchClientsReq.type, handleFetchClients);
    yield takeLatest(createClientReq.type, handleCreateClient);
    yield takeLatest(clearBonusesReq.type, handleClearBonuses);
    yield takeLatest(deleteClientStart.type, handleDeleteClient);
}
