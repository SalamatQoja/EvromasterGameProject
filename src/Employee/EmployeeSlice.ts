import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { EmployeeResponse, EmployeesListResponse, CreateEmployeePayload } from "../Employee/EmployeeType";

interface EmployeesState {
    items: EmployeeResponse[];
    count: number;
    next: string | null;
    previous: string | null;
    page: number;
    pageSize: number;
    loading: boolean;
    error?: any | null; // сохраняем body ошибки (object) или строку
}

const initialState: EmployeesState = {
    items: [],
    count: 0,
    next: null,
    previous: null,
    page: 1,
    pageSize: 20,
    loading: false,
    error: null,
};

const employeesSlice = createSlice({
    name: "employees",
    initialState,
    reducers: {
        fetchEmployeesReq(state, _action: PayloadAction<{ page?: number; page_size?: number; search?: string; role?: string; store?: number } | undefined>) {
            state.loading = true;
            state.error = null;
        },
        fetchEmployeesSuccess(state, action: PayloadAction<EmployeesListResponse>) {
            state.loading = false;
            state.items = action.payload.results;
            state.count = action.payload.count;
            state.next = action.payload.next;
            state.previous = action.payload.previous;
            state.error = null;
        },
        fetchEmployeesFail(state, action: PayloadAction<any>) {
            state.loading = false;
            state.error = action.payload;
        },

        createEmployeeReq(state, _action: PayloadAction<CreateEmployeePayload>) {
            state.loading = true;
            state.error = null;
        },
        createEmployeeSuccess(state, action: PayloadAction<EmployeeResponse>) {
            state.loading = false;
            // добавляем созданного сотрудника в начало списка (можно push)
            state.items.unshift(action.payload);
            state.count = (state.count || 0) + 1;
            state.error = null;
        },
        createEmployeeFail(state, action: PayloadAction<any>) {
            state.loading = false;
            state.error = action.payload;
        },

        setEmployeesPage(state, action: PayloadAction<number>) { state.page = action.payload; },
        setEmployeesPageSize(state, action: PayloadAction<number>) { state.pageSize = action.payload; },
    },
});

export const {
    fetchEmployeesReq,
    fetchEmployeesSuccess,
    fetchEmployeesFail,
    createEmployeeReq,
    createEmployeeSuccess,
    createEmployeeFail,
    setEmployeesPage,
    setEmployeesPageSize,
} = employeesSlice.actions;

export default employeesSlice.reducer;
