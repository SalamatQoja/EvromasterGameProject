import { combineReducers } from "redux";
import EmployeeReducer from "../Employee/EmployeeSlice";
import AuthReducer from "../Authorzitaion/AuthorSlice";
import storesReducer from "../Stories/StoriesSlice";
import ClientsReducer from "../Clients/ClientSlice";
import PurchasesReducer from "../Purchases/PurchaesSlice";
import GameReducer from "../Games/GameSlice"
import NotifyReducer from "../Notification/NotificationSlice"

export const rootReducer = combineReducers({
    Authorzitation: AuthReducer,
    stores: storesReducer,
    employees: EmployeeReducer,
    clients: ClientsReducer,
    purchases: PurchasesReducer,
    games: GameReducer,
    notifications: NotifyReducer

});

export type RootState = ReturnType<typeof rootReducer>;