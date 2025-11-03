// // employeesSaga.ts
// import { call, put, takeLatest } from "redux-saga/effects";
// import { createEmployeeApi } from "../Api/Api";
// import {
//     createEmployeeReq,
//     createEmployeeSuccess,
//     createEmployeeFail,
// } from "../Employee/EmployeeSlice";
// import type { PayloadAction } from "@reduxjs/toolkit";
// import type { EmployeeRequest } from "../Employee/EmployeeType";
// import type { SagaIterator } from "redux-saga";

// function* handleCreateEmployee(action: PayloadAction<EmployeeRequest>): SagaIterator {
//     try {
//         const payload = action.payload;
//         const created = yield call(createEmployeeApi, payload);
//         yield put(createEmployeeSuccess(created));
//         // Можно добавить: уведомление (toast) или редирект через history
//     } catch (err: any) {
//         // err.body может содержать validation object like { phone_number: ["..."] }
//         const body = err?.body;
//         const message = err?.message ?? "Server error";
//         yield put(createEmployeeFail({ message, errors: body ?? null }));
//     }
// }

// export function* employeesSaga() {
//     yield takeLatest(createEmployeeReq.type, handleCreateEmployee);
// }
// // src/store/employeesSaga.ts
// import { call, put, takeLatest } from "redux-saga/effects";
// import { getEmployeesApi } from "../Api/Api";
// import { fetchEmployeesReq, fetchEmployeesSuccess, fetchEmployeesFail } from "../Employee/EmployeeSlice";
// import type { SagaIterator } from "redux-saga";
// import type { PayloadAction } from "@reduxjs/toolkit";

// function* handleFetchEmployees(action: PayloadAction<{ page?: number; page_size?: number; search?: string; role?: string; store?: number } | undefined>): SagaIterator {
//     try {
//         const params = action.payload ?? {};
//         const resp = yield call(getEmployeesApi as any, params);
//         yield put(fetchEmployeesSuccess(resp));
//     } catch (err: any) {
//         const msg = err?.body?.detail || err?.body || err?.message || "Fetch employees failed";
//         yield put(fetchEmployeesFail(typeof msg === "string" ? msg : JSON.stringify(msg)));
//     }
// }

// export default function* employeesWatcher() {
//     yield takeLatest(fetchEmployeesReq.type, handleFetchEmployees);
// }
import { call, put, takeLatest } from "redux-saga/effects";
import { createEmployeeApi, getEmployeesApi } from "../Api/Api";
import { createEmployeeReq, createEmployeeSuccess, createEmployeeFail, fetchEmployeesSuccess, fetchEmployeesFail, fetchEmployeesReq } from "../Employee/EmployeeSlice";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { CreateEmployeePayload} from "../Employee/EmployeeType";
import type { SagaIterator } from "redux-saga";
import { notify } from "../Notification/NotificationSlice";

function* handleFetchEmployees(action: PayloadAction<{ page?: number; page_size?: number; search?: string; role?: string; store?: number } | undefined>): SagaIterator {
    try {
        const params = action.payload ?? { page: 1, page_size: 20 };
        const resp: any = yield call(getEmployeesApi as any, params);
        yield put(fetchEmployeesSuccess(resp));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Fetch failed";
        yield put(fetchEmployeesFail(body));
    }
}


function* handleCreateEmployee(action: PayloadAction<CreateEmployeePayload>): SagaIterator {
    try {
        const created: any = yield call(createEmployeeApi as any, action.payload);
        yield put(createEmployeeSuccess(created));
         yield put(notify({ message: `Сотрудник "${created.name}" создана`, variant: "success", options: { autoHideDuration: 4000 } }));
        console.log("employesSaga", created);
        // необязательно: можно show toast или navigate
    } catch (err: any) {
        // err.body может содержать объект полевых ошибок или detail
        const body = err?.body;
        let message = err?.message || "Create employee failed";

        // если сервер вернул полевые ошибки (object), склеим в строку
        if (body && typeof body === "object") {
            // пример: { phone_number: ["..."] }
            const parts: string[] = [];
            for (const k of Object.keys(body)) {
                const v = body[k];
                if (Array.isArray(v)) parts.push(`${k}: ${v.join(", ")}`);
                else parts.push(`${k}: ${String(v)}`);
            }
            message = parts.join(" | ");
        } else if (typeof body === "string") {
            message = body;
        }

        yield put(createEmployeeFail(String(message)));
    }
}

export default function* employeesWatcher() {
    yield takeLatest(createEmployeeReq.type, handleCreateEmployee);
    yield takeLatest(fetchEmployeesReq.type, handleFetchEmployees);
}
