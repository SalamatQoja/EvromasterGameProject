import { all } from "redux-saga/effects";
import employeesWatcher from "../Employee/EmployeeSagas";
import watchAuth from "../Authorzitaion/AuthorSagas";
import storesWatcher from "../Stories/StoriesSaga";
import clientsWatcher from "../Clients/ClientSaga";
import purchasesWatcher from "../Purchases/PurchasesSaga";
import gamesWatcher from "../Games/GamesSaga";

export default function* rootSaga() {
    yield all([
        watchAuth(),
        storesWatcher(),
        employeesWatcher(),
        clientsWatcher(),
        purchasesWatcher(),
        gamesWatcher()
    ]);
}