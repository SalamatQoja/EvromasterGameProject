// // // src/components/CreateStoreForm.tsx
// import React, { useEffect, useState } from "react";
// import { useForm } from "react-hook-form";
// import { Box, TextField, Button, Typography } from "@mui/material";
// import { useAppDispatch, useAppSelector } from "../hook";
// import { createStoreReq } from "../Stories/StoriesSlice";

// type FormValues = { name: string; address: string };

// export const CreateStoreForm: React.FC = () => {
//     const dispatch = useAppDispatch();
//     const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ defaultValues: { name: "", address: "" } });

//     const loading = useAppSelector((s: any) => (s.stores ?? {}).loading ?? false);
//     const serverError = useAppSelector((s: any) => (s.stores ?? {}).error ?? null);
//     const stores = useAppSelector((s: any) => (s.stores ?? {}).items ?? []);
//     // optional: last created store
//     const [successMessage, setSuccessMessage] = useState<string | null>(null);

//     // если последний item добавился — покажем сообщение и сбросим форму
//     useEffect(() => {
//         if (!loading && !serverError && stores.length > 0) {
//             const last = stores[stores.length - 1];
//             setSuccessMessage(`Магазин создан: ${last.name} (id=${last.id})`);
//             reset({ name: "", address: "" });
//             // сбросим сообщение через 4 сек
//             const t = setTimeout(() => setSuccessMessage(null), 4000);
//             return () => clearTimeout(t);
//         }
//     }, [stores, loading, serverError, reset]);

//     const onSubmit = (data: FormValues) => {
//         setSuccessMessage(null);
//         dispatch(createStoreReq(data));
//         console.log("storePage", data);
//     };


//     return (
//         <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 600 }}>
//             <Typography variant="h6" mb={2}>Создать магазин</Typography>

//             <TextField
//                 label="Название"
//                 {...register("name", { required: "Введите название" })}
//                 error={!!errors.name}
//                 helperText={errors.name?.message as string}
//                 fullWidth
//                 sx={{ mb: 2 }}
//             />

//             <TextField
//                 label="Адрес"
//                 {...register("address", { required: "Введите адрес" })}
//                 error={!!errors.address}
//                 helperText={errors.address?.message as string}
//                 fullWidth
//                 sx={{ mb: 2 }}
//             />

//             <Button type="submit" variant="contained" disabled={loading}>
//                 {loading ? "Создаётся..." : "Создать"}
//             </Button>

//             {serverError && <div style={{ color: "crimson", marginTop: 12 }}>{serverError}</div>}
//             {successMessage && <div style={{ color: "green", marginTop: 12 }}>{successMessage}</div>}
//         </Box>
//     );
// };

// export default CreateStoreForm;
// // src/components/CreateStoreForm.tsx
// // import React from "react";
// // import { useForm } from "react-hook-form";
// // import { Box, TextField, Button, Typography } from "@mui/material";
// // import { useAppDispatch, useAppSelector } from "../hook";
// // import { createStoreReq } from "../Stories/StoriesSlice";
// // import { data } from "react-router-dom";

// // type FormValues = { name: string; address: string };

// // export const CreateStoreForm: React.FC = () => {
// //     const dispatch = useAppDispatch();
// //     const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ defaultValues: { name: "", address: "" } });
// //     const loading = useAppSelector((s: any) => (s.stores ?? {}).loading ?? false);
// //     const user = useAppSelector((s: any) => (s.auth ?? s.Authorzitaion ?? {}).user);
// //     const isSuperadmin = user?.role === "superadmin";
// //     // if (!isSuperadmin) return null; // скрываем форму для остальных

// //     const onSubmit = (data: FormValues) => dispatch(createStoreReq({ name: data.name.trim(), address: data.address.trim() }));
// //     // console.log("StorePage", onSubmit);

// //     return (
// //         <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 600 }}>
// //             <Typography variant="h6" mb={2}>Создать магазин</Typography>
// //             <TextField label="Название" {...register("name", { required: true })} error={!!errors.name} fullWidth sx={{ mb: 2 }} />
// //             <TextField label="Адрес" {...register("address", { required: true })} error={!!errors.address} fullWidth sx={{ mb: 2 }} />
// //             <Button type="submit" variant="contained" disabled={loading}>{loading ? "Создаётся..." : "Создать"}</Button>
// //         </Box>
// //     );
// // };
// // export default CreateStoreForm;

// src/components/CreateStoreForm.tsx
import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { Box, TextField, Button, Typography, Container } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../hook";
import { createStoreReq } from "../Stories/StoriesSlice";

type FormValues = { name: string; address: string };

type Props = {
    onClose?: () => void;
    onCreated?: (clientId: number) => void;
};

export const CreateStoreForm: React.FC<Props> = () => {
    const dispatch = useAppDispatch();
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({ defaultValues: { name: "", address: "" } });

    const loading = useAppSelector((s: any) => (s.stores ?? {}).loading ?? false);
    const serverError = useAppSelector((s: any) => (s.stores ?? {}).error ?? null);
    const stores = useAppSelector((s: any) => (s.stores ?? {}).storesItems ?? []);
    const prevStoresCount = useRef<number>(stores.length);

    // если сервер вернул поле-ошибки (например { name: ["..."] }), пробросим в форму
    useEffect(() => {
        if (!serverError) return;
        if (typeof serverError === "object" && !Array.isArray(serverError)) {
            Object.entries(serverError).forEach(([field, value]) => {
                const message = Array.isArray(value) ? value.join(" ") : String(value);
                // типизация: возможны несуществующие поля -> игнорим лишние
                // @ts-ignore
                setError(field, { type: "server", message });
            });
        } else if (typeof serverError === "string") {
            // глобальная ошибка — можно показать toast через notify (saga уже делает), или setError("__global", ...)
            // оставляем как есть (NotificationHandler покажет её)
            console.warn("Create store error:", serverError);
        } else {
            console.warn("Create store unknown error:", serverError);
        }
    }, [serverError, setError]);

    // detect successful creation by checking increase in stores.length
    useEffect(() => {
        if (stores.length > prevStoresCount.current) {
            // reset form after successful create
            reset({ name: "", address: "" });
        }
        prevStoresCount.current = stores.length;
    }, [stores, reset]);



    const onSubmit = (data: FormValues) => {
        // trim and validate minimal
        const payload = { name: data.name.trim(), address: data.address.trim() };
        if (!payload.name || !payload.address) return;
        dispatch(createStoreReq(payload));
        console.log("storepage", payload);
    };

    const handleCancel = (e?: React.MouseEvent) => {
        e?.preventDefault();
        e?.stopPropagation();
        reset({ name: "", address: "" });
        // onClose?.();
    };


    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{
            maxWidth: 400, height: 235, backgroundColor: "white",
            borderColor: "red", position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
             margin: "auto", overflow: "hidden"
        }}>
            <Container style={{ width: 370 }}>
                <Typography variant="h6" mb={2} textAlign="center">
                    Создать магазин
                </Typography>

                <TextField
                    label="Название"
                    {...register("name", { required: "Введите название" })}
                    error={!!errors.name}
                    helperText={errors.name?.message as string}
                    fullWidth
                    sx={{ mb: 2, outline: 0 }}
                />

                <TextField
                    label="Адрес"
                    {...register("address", { required: "Введите адрес" })}
                    error={!!errors.address}
                    helperText={errors.address?.message as string}
                    fullWidth
                    sx={{ mb: 2 }}
                />
                <Container style={{display: "flex", flexDirection: "row", gap: 7, marginLeft: 102}}>
                    <Button type="button" variant="outlined" onClick={handleCancel} disabled={loading}
                    style={{ borderColor: "gray", outline: 0, width: 95, borderRadius: 8}}>Отменить</Button>
                    <Button type="submit" variant="contained" disabled={loading || isSubmitting}
                    style={{width: 95, borderRadius: 8}}>
                        {loading ? "Создаётся..." : "Создать"}
                    </Button>
                </Container>
            </Container>
        </Box>
    );
};

export default CreateStoreForm;

