import React, { useEffect, useState } from "react";
import { Box, Button, TextField, Typography, CircularProgress, Autocomplete } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
// import { getClientApi } from "../Api/Api";
import { useAppDispatch, useAppSelector } from "../hook"; // ваш hook
import { createPurchaseReq } from "../Purchases/PurchaesSlice"; // путь к экшену
import { getStoresApi, getClientApi } from "../Api/Service"; // опционально, если нужен поиск магазинов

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
    // const currentUser = useAppSelector((s: any) => (s.auth ?? {}).user);
    // const isSuperadmin = currentUser?.role === "superadmin";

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
