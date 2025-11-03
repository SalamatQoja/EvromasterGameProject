// src/components/NotificationHandler.tsx
import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hook";
import { useSnackbar } from "notistack";
import { clearNotify } from "../Notification/NotificationSlice";

const NotificationHandler: React.FC = () => {
    const dispatch = useAppDispatch();
    const notification = useAppSelector((s: any) => s.notifications?.last);
    const { enqueueSnackbar } = useSnackbar();

    useEffect(() => {
        if (!notification || !notification.message) return;

        // show snackbar
        enqueueSnackbar(notification.message, {
            variant: (notification.variant as any) || "default",
            ...(notification.options || {}),
        });

        // clear so we don't show it again
        dispatch(clearNotify());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [notification?.message, notification?.variant, enqueueSnackbar, dispatch]);

    return null;
};

export default NotificationHandler;
