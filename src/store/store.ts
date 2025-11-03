import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import { rootReducer } from "../RootReducer/RootReducer";
import rootSaga from "../rootSaga/rootSaga";

const sagaMiddleWare = createSagaMiddleware();

export const store = configureStore({
    reducer: rootReducer,

    middleware: (getDefaultMiddleWare) => 
        getDefaultMiddleWare({thunk: false}).concat(sagaMiddleWare),
});

sagaMiddleWare.run(rootSaga);

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;