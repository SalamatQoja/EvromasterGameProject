
import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, Typography, MenuItem, CircularProgress, Container } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import { useAppDispatch, useAppSelector } from "../hook";
import { createEmployeeReq } from "../Employee/EmployeeSlice";
import { getStoresApi } from "../Api/Api"; // проверьте путь
import type { StoreInfo } from "../Employee/EmployeeType";

type FormValues = {
    phone_number: string;
    full_name?: string;
    role: "seller" | "store_admin" | "superadmin";
    store?: StoreInfo | null; // в форме храним объект
    password: string;
};

type Props = {
    onClose?: () => void;
    onCreated?: (clientId: number) => void;
};

export const CreateEmployeeForm: React.FC<Props> = () => {
    const dispatch = useAppDispatch();
    const { control, register, handleSubmit, setError, reset, setValue, watch, formState: { errors } } = useForm<FormValues>({
        defaultValues: { phone_number: "", full_name: "", role: "seller", store: null, password: "" }
    });

    const loading = useAppSelector((s: any) => (s.employees ?? {}).loading ?? false);
    const serverError = useAppSelector((s: any) => (s.employees ?? {}).error ?? null);
    const currentUser = useAppSelector((s: any) => (s.auth ?? s.Authorzitaion ?? {}).user);
    const isSuperadmin = currentUser?.role === "superadmin";
    const isStoreadmin = currentUser?.role === "store_admin";
    const currentUserStore = currentUser?.store ?? null;
    const employees = useAppSelector((s: any) => (s.employees ?? {}).items ?? []);
    const prevCount = useRef<number>(employees.length);
    const [options, setOptions] = useState<StoreInfo[]>([]);
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const loadingStores = open && options.length === 0;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        console.debug("[Parent] visible changed:", visible);
    }, [visible]);
    // const [backModal, setBackModal] = useState<EmployeesListResponse | null>(null);

    // Debounce fetch
    useEffect(() => {
        let active = true;
        if (!open) return undefined;

        const timer = setTimeout(() => {
            (async () => {
                try {
                    const res = await getStoresApi(inputValue || undefined, 50);
                    if (!active) return;
                    setOptions(res);
                } catch (e) {
                    console.warn("getStoresApi error", e);
                    if (active) setOptions([]);
                }
            })();
        }, 300); // 300ms debounce

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [open, inputValue]);

    useEffect(() => {
        if (!isSuperadmin && currentUserStore) {
            // устанавливаем объект store в форму, чтобы Autocomplete показал текущее значение
            setValue("store", currentUserStore as StoreInfo);
        } else if (isSuperadmin) {
            setValue("store", null);
        }
    }, [isSuperadmin, currentUserStore, setValue]);

    // Server errors -> setError
    useEffect(() => {
        if (!serverError) return;
        if (typeof serverError === "object") {
            Object.entries(serverError).forEach(([k, v]) => {
                const message = Array.isArray(v) ? v.join(" ") : String(v);
                // @ts-ignore
                setError(k, { type: "server", message });
            });
        }
    }, [serverError, setError]);

    useEffect(() => {
        if (!loading && employees.length > prevCount.current) {
            reset({ phone_number: "", full_name: "", role: "seller", store: isSuperadmin ? null : currentUserStore ?? null, password: "" });
            // setVisible(false);
        }
        prevCount.current = employees.length;
    }, [employees, loading, reset, isSuperadmin, currentUserStore]);

    const roleOptions: FormValues["role"][] = isSuperadmin
        ? ["seller", "store_admin", "superadmin"]
        : isStoreadmin
            ? ["seller"]
            : []; // 

    const normalizePhone = (v?: string) => (v ? v.replace(/\s+/g, "").replace(/[()\-]/g, "") : "");


    // const onSubmit = (data: FormValues) => {
    //     const payload: CreateEmployeePayload = {
    //         phone_number: data.phone_number,
    //         full_name: data.full_name ?? null,
    //         role: data.role,
    //         // если superadmin: отправляем выбранный store id или null, иначе undefined (бэкенд сам прикрепит current store)
    //         store: isSuperadmin ? (data.store ? Number(data.store.id) : null) : undefined,
    //         password: data.password,
    //     };
    //     dispatch(createEmployeeReq(payload));
    // };

    const onSubmit = (data: FormValues) => {
        const phone = normalizePhone(data.phone_number);
        const password = data.password ?? "";
        if (!phone || !password) {
            // local validation fallback
            if (!phone) setError("phone_number" as any, { type: "manual", message: "Введите номер" });
            if (!password) setError("password" as any, { type: "manual", message: "Введите пароль" });
            return;
        }

        const payload: any = {
            phone_number: phone,
            full_name: data.full_name ?? null,
            role: data.role,
            password: password,
        };
        if (isSuperadmin) {
            payload.store = data.store ? Number(data.store.id) : null;
        } else {
            // store_admin / seller -> backend should attach requester.storeId if undefined
            payload.store = undefined;
        }

        dispatch(createEmployeeReq(payload));
    };

    const handleCancel = (e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        console.debug("[CreateEmployeeForm] handleCancel called");
        // clear form and errors
        reset({ phone_number: "", full_name: "", role: "seller", store: isSuperadmin ? null : currentUserStore ?? null, password: "" });
        // clear react-hook-form errors
        Object.keys(errors).forEach((k) => {
            // @ts-ignore
            setError(k, { type: "manual", message: "" });
        });
        // finally close modal
        try {
            setVisible(false);
        } catch (err) {
            console.error("[CreateEmployeeForm] setVisible failed", err);
        }
    };

    const role = watch("role");
    const requireStoreWhenSeller = isSuperadmin && role === "seller";


    return (
        <>
            <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ overflowY: "hidden" }}>
                <Typography variant="h6" mb={1.5} style={{ marginTop: "30px", textAlign: "center" }}>Создать сотрудника</Typography>
                <div style={{ overflow: "hidden", width: 300, margin: "auto" }}>

                    <TextField
                        label="Телефон номер"
                        {...register("phone_number", {
                            required: "Введите номер",
                            validate: v => /^\+998\d{9}$/.test(v || "") || "Формат +998XXXXXXXXX"
                        })}
                        error={!!errors.phone_number}
                        helperText={errors.phone_number?.message as string}
                        fullWidth sx={{ mb: 2 }}
                        style={{ height: "47px" }}
                    />

                    <TextField
                        label="Имя"
                        {...register("full_name")}
                        error={!!errors.full_name}
                        helperText={errors.full_name?.message as string}
                        fullWidth sx={{ mb: 2 }}
                    />
                    <TextField
                        select
                        label="Роль"
                        defaultValue="seller"
                        {...register("role")}
                        fullWidth sx={{ mb: 2 }}
                    >
                        {roleOptions.map((r) => (
                            <MenuItem key={r} value={r}>{r}</MenuItem>
                        ))}
                    </TextField>

                    {/* Store field: editable only for superadmin; readonly display for others */}
                    {isSuperadmin ? (
                        <Controller
                            name="store"
                            control={control}
                            rules={{ validate: v => (requireStoreWhenSeller ? !!v || "Выберите магазин" : true) }}
                            render={({ field }) => (
                                <Autocomplete
                                    {...field}
                                    value={field.value ?? null}
                                    onChange={(_, newValue) => field.onChange(newValue)}
                                    inputValue={inputValue}
                                    onInputChange={(_, newInput) => setInputValue(newInput)}
                                    open={open}
                                    onOpen={() => setOpen(true)}
                                    onClose={() => setOpen(false)}
                                    options={options}
                                    getOptionLabel={(option) => option ? `${option.name} (${option.id})` : ""}
                                    isOptionEqualToValue={(option, value) => option?.id?.toString() === value?.id?.toString()}
                                    loading={loadingStores}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Магазин (выберите)"
                                            helperText={errors.store ? (errors.store.message as string) : ""}
                                            error={!!errors.store}
                                            fullWidth
                                            InputProps={{
                                                ...params.InputProps,
                                                endAdornment: (
                                                    <>
                                                        {loadingStores ? <CircularProgress color="inherit" size={20} /> : null}
                                                        {params.InputProps.endAdornment}
                                                    </>
                                                )
                                            }}
                                        />
                                    )}
                                    sx={{ mb: 2 }}
                                />
                            )}
                        />
                    ) : (
                        // show readonly store info for store_admin/seller
                        <TextField
                            label="Магазин"
                            value={currentUserStore ? `${currentUserStore.name} (${currentUserStore.id})` : "—"}
                            fullWidth
                            InputProps={{ readOnly: true }}
                            sx={{ mb: 2 }}
                        />
                    )}
                    {/* 
                <TextField
                    select
                    label="Роль"
                    defaultValue="seller"
                    {...register("role")}
                    fullWidth sx={{ mb: 2 }}
                >
                    <MenuItem value="seller">seller</MenuItem>
                    <MenuItem value="store_admin">store_admin</MenuItem>
                    <MenuItem value="superadmin">superadmin</MenuItem>
                </TextField>
                <Controller
                    name="store"
                    control={control}
                    rules={{
                        validate: v => (requireStoreWhenSeller ? !!v || "Выберите магазин" : true)
                    }}
                    render={({ field }) => (
                        <Autocomplete
                            {...field}
                            // Autocomplete expects value/object, ensure we pass the object or null
                            value={field.value ?? null}
                            onChange={(_, newValue) => field.onChange(newValue)}
                            inputValue={inputValue}
                            onInputChange={(_, newInput) => setInputValue(newInput)}
                            open={open}
                            onOpen={() => setOpen(true)}
                            onClose={() => setOpen(false)}
                            options={options}
                            getOptionLabel={(option) => (option ? `${option.name} (${option.id})` : "")}
                            isOptionEqualToValue={(option, value) => option.id === value?.id}
                            loading={loadingStores}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label={isSuperadmin ? "Магазин (выберите)" : "Магазин (можно выбрать или оставить текущий)"}
                                    helperText={errors.store ? (errors.store.message as string) : ""}
                                    error={!!errors.store}
                                    fullWidth
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {loadingStores ? <CircularProgress color="inherit" size={20} /> : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        )
                                    }}
                                />
                            )}
                            sx={{ mb: 2 }}
                        />
                    )}
                /> */}

                    <TextField
                        label="Пароль"

                        {...register("password", { required: "Введите пароль" })}
                        type="password"
                        error={!!errors.password}
                        helperText={errors.password?.message as string}
                        fullWidth sx={{ mb: 2 }}
                    />
                    <Container sx={{ width: 300, display: "flex", flexDirection: "row", gap: 1, marginLeft: 9 }}>
                        <Button type="button" variant="outlined" onClick={handleCancel}
                            disabled={loading} style={{ borderRadius: 8, width: "95px", outline: 0 }}>
                            Отменить
                        </Button>
                        <Button type="submit" variant="contained" disabled={loading}
                            style={{ borderRadius: 8, outline: 0 }}>
                            {loading ? "Создаётся..." : "Создать"}
                        </Button>
                    </Container>
                </div>
            </Box>
        </>
    );
};

export default CreateEmployeeForm;
