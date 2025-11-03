// src/components/CreatePurchaseForm.tsx
// import React, { useEffect, useState } from "react";
// import { useForm, Controller } from "react-hook-form";
// import { Box, TextField, Button, Typography, CircularProgress } from "@mui/material";
// import Autocomplete from "@mui/material/Autocomplete";
// import { useAppDispatch, useAppSelector } from "../hook";
// import { createPurchaseReq } from "../Purchases/PurchaesSlice"
// import { getStoresApi, getClientApi } from "../Api/Api";
// import type { StoreInfo } from "../Employee/EmployeeType";
// import { blueGrey } from '@mui/material/colors';

// type FormValues = {
//     client: { id: number; full_name?: string; phone_number?: string } | null;
//     store: StoreInfo | null;
//     amount: string;
// };

// type StoreInfo = {
//     id: number;
//     name?: string;
//     address?: string;
//     created_at?: string;
//     can_purchase?: boolean;
// // };
// type StoreOption =  {
//     id: number;
//     name?: string;

// }

// type ClientOption = {
//     id: number;
//     full_name?: string | null;
//     phone_number?: string | null;
// };

// type FormValues = {
//     client: ClientOption | null;
//     store: StoreInfo | null;
//     amount: number | null;
// };

// type Props = {
//     onClose?: () => void;              // вызывается при отмене/закрытии
//     client: (gameId: number) => void; // опционально — родитель может обработать переход в GameDetail
// };

// export const CreatePurchaseForm: React.FC<Props> = ({client, onClose }) => {
//     const dispatch = useAppDispatch();
//     const { control, register, handleSubmit, setValue, reset, setError, formState: { errors } } = useForm<FormValues>({
//         defaultValues: { client: null, store: null, amount: "" }
//     });

//     const loading = useAppSelector((s: any) => (s.purchases ?? {}).loading ?? false);
//     const currentUser = useAppSelector((s: any) => (s.auth ?? s.Authorzitaion ?? {}).user);
//     const isSuperadmin = currentUser?.role === "superadmin";
//     const primary = blueGrey[900];


//     // clients autocomplete
//     const [clientOptions, setClientOptions] = useState<any[]>([]);
//     const [clientOpen, setClientOpen] = useState(false);
//     const [clientInput, setClientInput] = useState("");
//     const clientLoading = clientOpen && clientOptions.length === 0;

//     // stores autocomplete
//     const [storeOptions, setStoreOptions] = useState<StoreInfo[]>([]);
//     const [storeOpen, setStoreOpen] = useState(false);
//     const [storeInput, setStoreInput] = useState("");
//     const storeLoading = storeOpen && storeOptions.length === 0;

//     useEffect(() => {
//         let active = true;
//         if (!clientOpen) return undefined;
//         const t = setTimeout(async () => {
//             try {
//                 const res = await getClientApi({ search: clientInput, page_size: 20 });
//                 if (!active) return;
//                 setClientOptions(res.results ?? []);
//             } catch (e) { if (active) setClientOptions([]); }
//         }, 300);
//         return () => { active = false; clearTimeout(t); };
//     }, [clientOpen, clientInput]);

//     useEffect(() => {
//         let active = true;
//         if (!storeOpen) return undefined;
//         const t = setTimeout(async () => {
//             try {
//                 const res = await getStoresApi(storeInput, 50);
//                 if (!active) return;
//                 setStoreOptions(res);
//             } catch (e) { if (active) setStoreOptions([]); }
//         }, 300);
//         return () => { active = false; clearTimeout(t); };
//     }, [storeOpen, storeInput]);

//     // prefill store for non-superadmin
//     useEffect(() => {
//         if (!isSuperadmin && currentUser?.store) {
//             setValue("store", currentUser.store);
//         }
//     }, [isSuperadmin, currentUser, setValue]);

//     const getId = (v: any): number | null => {
//         if (v == null) return null;
//         if (typeof v === "number") return v;
//         if (typeof v === "string") {
//             const n = Number(v);
//             return Number.isFinite(n) ? n : null;
//         }
//         if (typeof v === "object") {
//             // if ("id" in v) return Number((v as any).id);
//             if ("id" in v && (v.id !== null)) return Number(v.id);
//             // если объект имеет поле value/id
//             // if ("value" in v) return Number(v.value);
//         }
//         return null;
//     };

//     const onSubmit = (data: FormValues) => {
//         console.debug("form data", data);
//         if (!data.client || !data.client.id) {
//             setError("client", { type: "required", message: "Выберите клиента" });


//             return; // set error
//         }

//         // const storeId = isSuperadmin ? getId(data.store) : (currentUser?.store?.id ?? null);
//         const clientId = getId(data.client);
//         if (!clientId) {
//             setError("client", { type: "required", message: "Выберите клиента" });
//             return;
//         }

//         // store: если супер-админ — берем выбранный магазин, иначе используем магазин текущего пользователя
//         const storeIdFromForm = getId(data.store);
//         const storeId = isSuperadmin ? storeIdFromForm : (currentUser?.store?.id ? Number(currentUser.store.id) : null);

//         // если superadmin обязан выбрать магазин
//         if (isSuperadmin && storeId === null) {
//             setError("store", { type: "required", message: "Выберите магазин" });
//             return;
//         }

//         const amountNum = Number(data.amount);
//         if (Number.isNaN(amountNum || amountNum <= 0)) {
//             setError("amount", { type: "validate", message: "Сумма должна быть числом" });
//             return;
//         }

//         const payload: any = {
//             client: clientId,
//             store: storeId ?? null,
//             amount: amountNum
//         };
//         console.debug("createPurchase -> payload", payload);

//         dispatch(createPurchaseReq(payload));
//     };

//     const handleCancel = (e?: React.MouseEvent) => {
//         e?.preventDefault();
//         e?.stopPropagation();
//         reset({ client: null, store: null, amount: "" });
//         onClose?.();
//     };

//     return (
//         <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 700 }}>
//             <Typography variant="h6" mb={2.5} textAlign="center" color={primary}>Создать покупку</Typography>

//             <Controller
//                 name="client"
//                 control={control}
//                 rules={{ required: "Выберите клиента" }}
//                 render={({ field }) => (
//                     <Autocomplete
//                         {...field}
//                         value={field.value}
//                         onChange={(_, v) => field.onChange(v)}
//                         inputValue={clientInput}
//                         onInputChange={(_, v) => setClientInput(v)}
//                         onOpen={() => setClientOpen(true)}
//                         onClose={() => setClientOpen(false)}
//                         options={clientOptions}
//                         getOptionLabel={(opt: any) => opt ? `${opt.full_name ?? ""} ${opt.phone_number ?? ""}` : ""}
//                         isOptionEqualToValue={(o, v) => o.id === v?.id}
//                         loading={clientLoading}
//                         renderInput={(params) => (
//                             <TextField
//                                 {...params}
//                                 label="Клиент (по имени или телефону)"
//                                 error={!!errors.client}
//                                 helperText={errors.client ? (errors.client.message as string) : ""}
//                                 InputProps={{
//                                     ...params.InputProps,
//                                     endAdornment: (clientLoading ? <CircularProgress size={20} /> : null)
//                                 }}
//                                 sx={{ mb: 2 }}
//                             />
//                         )}
//                     />
//                 )}
//             />

//             {/* store autocomplete/select */}
//             <Controller
//                 name="store"
//                 control={control}
//                 render={({ field }) => (
//                     <Autocomplete
//                         {...field}
//                         value={field.value ?? null}
//                         onChange={(_, v) => field.onChange(v)}
//                         inputValue={storeInput}
//                         onInputChange={(_, v) => setStoreInput(v)}
//                         onOpen={() => setStoreOpen(true)}
//                         onClose={() => setStoreOpen(false)}
//                         options={storeOptions}
//                         getOptionLabel={(opt) => opt ? `${opt.name}` : ""}
//                         isOptionEqualToValue={(o, v) => !!o && !!v && o.id === v?.id}
//                         loading={storeLoading}
//                         disabled={!isSuperadmin && !!currentUser?.store}
//                         renderInput={(params) => (
//                             <TextField
//                                 {...params}
//                                 label="Магазин"
//                                 helperText={!isSuperadmin ? "Если пусто — будет использован ваш магазин" : ""}
//                                 InputProps={{
//                                     ...params.InputProps,
//                                     endAdornment: (storeLoading ? <CircularProgress size={20} /> : null)
//                                 }}
//                                 sx={{ mb: 2 }}
//                             />
//                         )}
//                     />
//                 )}
//             />

//             <TextField
//                 label="Сумма"
//                 {...register("amount", { required: "Введите сумму", validate: v => !isNaN(Number(v)) || "Должно быть число" })}
//                 error={!!errors.amount}
//                 helperText={errors.amount?.message as string}
//                 fullWidth sx={{ mb: 2 }}
//                 type="number"
//             />
//             <Box sx={{ marginLeft: 3, display: "flex", gap: 1 }}>
//                 <Button type="button" variant="outlined" onClick={handleCancel} disabled={loading}>Отменить</Button>
//                 <Button type="submit" variant="contained" disabled={loading}>
//                     {loading ? "Создаётся..." : "Создать покупку"}
//                 </Button>
//             </Box>
//         </Box>
//     );
// };
// export default CreatePurchaseForm;
// // function getId(client: ClientOption | null) {
// //     throw new Error("Function not implemented.");
// // }

import React, { useEffect, useState } from "react";
import { Box, Button, TextField, Typography, CircularProgress, Autocomplete } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { getClientApi } from "../Api/Api";
import { useAppDispatch, useAppSelector } from "../hook"; // ваш hook
import { createPurchaseReq } from "../Purchases/PurchaesSlice"; // путь к экшену
import { getStoresApi } from "../Api/Api"; // опционально, если нужен поиск магазинов

type StoreOption = {
    id: number;
    name?: string
};

type ClientOption = {
    id: number;
    full_name?: string | null;
    phone_number?: string
};

type Props = {
    client?: ClientOption | null;
    onClose?: () => void;
};

type FormValues = {
    client: ClientOption | null;
    store: StoreOption | null;
    amount: number | null;
};

const CreatePurchaseForm: React.FC<Props> = ({ client, onClose }) => {
    const dispatch = useAppDispatch();
    const loading = useAppSelector((s: any) => (s.purchases ?? {}).loading ?? false);
    const serverError = useAppSelector((s: any) => (s.purchases ?? {}).error ?? null);
    const currentUser = useAppSelector((s: any) => (s.auth ?? {}).user);
    const isSuperadmin = currentUser?.role === "superadmin";

    const { control, register, handleSubmit, setError, reset, formState: { errors } } =
        useForm<FormValues>({
            defaultValues: {
                client: client ?? null,
                store: null,
                amount: null,
            }
        });

    const [clientOptions, setClientOptions] = useState<ClientOption[]>([]);
    const [clientOpen, setClientOpen] = useState(false);
    const [clientInput, setClientInput] = useState("");
    const clientLoading = clientOpen && clientOptions.length === 0;

    // stores autocomplete local cache
    const [storeOptions, setStoreOptions] = useState<StoreOption[]>([]);
    const [storeOpen, setStoreOpen] = useState(false);
    const [storeInput, setStoreInput] = useState("");
    const storeLoading = storeOpen && storeOptions.length === 0;

    useEffect(() => {
        // prefill client id if component opened with client prop
        if (client?.id) {
            // react-hook-form: set default via reset or setValue; here reset simpler
            reset((prev) => ({ ...prev, clientId: client.id }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [client]);

    useEffect(() => {
        let active = true;
        if (!clientOpen) return;
        const t = setTimeout(async () => {
            try {
                const res = await getClientApi({ search: clientInput, page_size: 20 });
                if (!active) return;
                setClientOptions(res.results ?? []);
            } catch (e) {
                if (active) setClientOptions([]);
            }
        }, 250);
        return () => { active = false; clearTimeout(t); };
    }, [clientOpen, clientInput]);

    // load stores on open or input (optional: use your getStoresApi)
    useEffect(() => {
        let active = true;
        if (!storeOpen) return;
        const t = setTimeout(() => {
            (async () => {
                try {
                    const res = await getStoresApi(storeInput || undefined, 50);
                    if (!active) return;
                    setStoreOptions(Array.isArray(res) ? res : (res ?? []));
                } catch (e) {
                    if (active) setStoreOptions([]);
                }
            })();
        }, 250);
        return () => { active = false; clearTimeout(t); };
    }, [storeOpen, storeInput]);

    useEffect(() => {
        // map server errors to form fields if object
        if (!serverError) return;
        if (typeof serverError === "object") {
            Object.entries(serverError).forEach(([k, v]) => {
                const message = Array.isArray(v) ? v.join(" ") : String(v);
                // try to map backend names to form fields
                if (k === "client" || k === "client_id") setError("clientId" as any, { type: "server", message });
                else if (k === "store") setError("store" as any, { type: "server", message });
                else if (k === "amount") setError("amount" as any, { type: "server", message });
                else setError(k as any, { type: "server", message });
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [serverError]);

    const onSubmit = (data: FormValues) => {
        // validation
        // const clientId = data.client ?? client?.id ?? null;
        if (!data.client || !data.client.id) {
            setError("clientId" as any, { type: "manual", message: "Выберите клиента" });
            return;
        }
    
        const clientId = Number(data.client.id);
        const storeId = data.store ? Number(data.store.id) : null;
        const amountNum = Number(data.amount ?? 0);
        if (!amountNum || Number.isNaN(amountNum) || amountNum <= 0) {
            setError("amount" as any, { type: "manual", message: "Введите корректную сумму" });
            return;
        }

        const payload = { client: clientId, store: storeId ?? null, amount: amountNum };
        dispatch(createPurchaseReq(payload));
        // keep UI: close/modal parent should react on success; optionally reset form
        // reset({ clientId: null, store: null, amount: null });
        onClose?.();
    };

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 520 }}>
            <Typography variant="h6" mb={2}>Создать покупку</Typography>

            {/* Client (readonly if client prop provided) */}
            {/* <TextField
                label="Клиент (id)"
                value={client?.id ? `${client?.full_name ?? ""} — ${client?.phone_number ?? ""}` : ""}
                InputProps={{ readOnly: !!client }}
                fullWidth
                sx={{ mb: 2 }}
                {...register("client")}
                onChange={() => { /* noop - keep react-hook-form happy if needed */ }
            {/* /> */}
            <Controller
                name="client"
                control={control}
                rules={{ required: "Клиент обязателен" }}
                render={({ field }) => (
                    <Autocomplete
                        {...field}
                        value={field.value ?? null}
                        onChange={(_, v) => field.onChange(v)}
                        inputValue={clientInput}
                        onInputChange={(_, v) => setClientInput(v)}
                        open={clientOpen}
                        onOpen={() => setClientOpen(true)}
                        onClose={() => setClientOpen(false)}
                        options={clientOptions}
                        getOptionLabel={(o: ClientOption) => o ? `${o.full_name ?? ""} ${o.phone_number ?? ""}` : ""}
                        isOptionEqualToValue={(o, v) => !!o && !!v && Number(o.id) === Number(v.id)}
                        loading={clientLoading}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Клиент (по имени или телефону)"
                                error={!!errors.client}
                                helperText={errors.client ? (errors.client.message as string) : ""}
                                InputProps={{
                                    ...params.InputProps,
                                    endAdornment: clientLoading ? <CircularProgress size={20} /> : params.InputProps.endAdornment
                                }}
                                sx={{ mb: 2 }}
                            />
                        )}
                    />
                )}
            />

            {/* Store (autocomplete for superadmin, readonly/preselected otherwise) */}
            {/* <Controller
                name="store"
                control={control}
                render={({ field }) => (
                    isSuperadmin ? (
                        <Autocomplete
                            {...field}
                            value={field.value ?? null}
                            onChange={(_, v) => field.onChange(v)}
                            inputValue={storeInput}
                            onInputChange={(_, v) => setStoreInput(v)}
                            open={storeOpen}
                            onOpen={() => setStoreOpen(true)}
                            onClose={() => setStoreOpen(false)}
                            options={storeOptions}
                            getOptionLabel={(o: any) => o ? `${o.name ?? `#${o.id}`}` : ""}
                            loading={storeLoading}
                            renderInput={(params) =>
                                <TextField
                                    {...params}
                                    label="Магазин (опционально)"
                                    helperText="Можно оставить пустым (если backend позволяет)"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: storeLoading ? <MuiCircularProgress size={20} /> : params.InputProps.endAdornment
                                    }}
                                    sx={{ mb: 2 }}
                                />
                            }
                        />
                    ) : (
                        <TextField
                            label="Магазин"
                            value={currentUser?.store?.name ?? ""}
                            InputProps={{ readOnly: true }}
                            fullWidth
                            sx={{ mb: 2 }}
                        />
                    )
                )}
            /> */}
            <Controller
                name="store"
                control={control}
                render={({ field }) => (
                    <Autocomplete
                        {...field}
                        value={field.value ?? null}
                        onChange={(_, v) => field.onChange(v)}
                        inputValue={storeInput}
                        onInputChange={(_, v) => setStoreInput(v)}
                        open={storeOpen}
                        onOpen={() => setStoreOpen(true)}
                        onClose={() => setStoreOpen(false)}
                        options={storeOptions}
                        getOptionLabel={(o: any) => o ? `${o.name ?? `#${o.id}`}` : ""}
                        isOptionEqualToValue={(o, v) => !!o && !!v && Number(o.id) === Number(v.id)}
                        loading={storeLoading}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Магазин (опционально)"
                                InputProps={{
                                    ...params.InputProps,
                                    endAdornment: storeLoading ? <CircularProgress size={20} /> : params.InputProps.endAdornment
                                }}
                                sx={{ mb: 2 }}
                            />
                        )}
                    />
                )}
            />

            <TextField
                label="Сумма"
                type="number"
                {...register("amount")}
                error={!!errors.amount}
                helperText={errors.amount?.message as string}
                fullWidth
                sx={{ mb: 2 }}
            />

            <Box display="flex" gap={1} justifyContent="flex-end">
                <Button onClick={() => { onClose?.(); }} disabled={loading}>Отмена</Button>
                <Button variant="contained" type="submit" disabled={loading}>
                    {loading ? <CircularProgress size={16} /> : "Добавить покупку"}
                </Button>
            </Box>
        </Box>
    );
};

export default CreatePurchaseForm;
