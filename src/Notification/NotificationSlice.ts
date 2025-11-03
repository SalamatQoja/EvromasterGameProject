// src/Notification/NotificationSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type SnackbarVariant = "default" | "error" | "success" | "warning" | "info";

export interface NotificationPayload {
    message: string;
    variant?: SnackbarVariant;
    options?: Record<string, any>;
}

interface NotificationsState {
    last?: NotificationPayload | null;
}

const initialState: NotificationsState = { last: null };

const notificationsSlice = createSlice({
    name: "notifications",
    initialState,
    reducers: {
        notify(state, action: PayloadAction<NotificationPayload>) {
            state.last = action.payload;
        },
        clearNotify(state) {
            state.last = null;
        },
    },
});

export const { notify, clearNotify } = notificationsSlice.actions;
export default notificationsSlice.reducer;
