import React, { useEffect, useRef} from "react";
import { Box, TextField, Button, Typography, Autocomplete, Container } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../hook";
import { createClientReq } from "../Clients/ClientSlice";
import type { StoreResponse } from "../Stories/StoriesType"; 
import { blueGrey } from "@mui/material/colors";

type FormValues = {
  phone_number: string;
  full_name?: string;
  amount?: number | null;
  store?: StoreResponse | null; 
};

type Props = {
  onClose?: () => void;
  onCreated?: (clientId: number) => void;
};

export const CreateClientForm: React.FC<Props> = ({ onCreated }) => {
  const dispatch = useAppDispatch();
  const { control, register, handleSubmit, setError, reset, formState: { errors } } = useForm<FormValues>({
    defaultValues: { phone_number: "", full_name: "", amount: undefined, store: null }
  });

  const clientloading = useAppSelector((s: any) => (s.clients ?? {}).loading ?? false);
  const serverError = useAppSelector((s: any) => (s.clients ?? {}).error ?? null);
  const clients = useAppSelector((s: any) => (s.clients ?? {}).client ?? []);
  const stores = useAppSelector((s: any) => (s.stores ?? {}).storeItem ?? []); 
  const currentUser = useAppSelector((s: any) => (s.auth ?? {}).user);
  const isSuperadmin = currentUser?.role === "superadmin";
  const primary = blueGrey[900];
  const successTimerRef = useRef<number | null>(null);
  const prevLoading = useRef<boolean>(false);
  
  // useEffect(() => {
  //   setStoreOptions(Array.isArray(stores) ? stores : []);
  // }, [stores]);

  // server field errors -> setError
  useEffect(() => {
    if (!serverError) return;
    if (typeof serverError === "object") {
      Object.entries(serverError).forEach(([k, v]) => {
        const message = Array.isArray(v) ? v.join(" ") : String(v);
        // map backend field names to form field names if necessary
        // example: backend returns "phone_number": [...] -> we setError("phone_number", ...)
        // @ts-ignore
        setError(k, { type: "server", message });
      });
    }
  }, [serverError, setError]);

  useEffect(() => {
    prevLoading.current = clientloading;
  }, [clientloading]);

  useEffect(() => {
    if (prevLoading.current && !clientloading && !serverError) {
      const last = clients[0];
      const id = last?.id ?? null;
      reset({ phone_number: "", full_name: "", amount: undefined, store: null });
      if (typeof id === "number" && id > 0) onCreated?.(id);

      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      successTimerRef.current = window.setTimeout(() => {
        // setSuccessMessage(null);
        successTimerRef.current = null;
      }, 3000) as unknown as number;
    }
  }, [clientloading, serverError, clients]);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
    };
  }, []);

  // helper to extract store id (accepts object or number or null)
  const getStoreId = (storeObj: any) => {
    if (!storeObj) return null;
    if (typeof storeObj === "number") return storeObj;
    if (typeof storeObj === "object" && (storeObj.id || storeObj.id === 0)) return Number(storeObj.id);
    return null;
  };

  const onSubmit = (data: FormValues) => {
    const phone = (data.phone_number ?? "").trim();
    if (!phone) {
      setError("phone_number" as any, { type: "manual", message: "Введите номер" });
      return;
    }

    // amount теперь опционален — не требуем его обязательно
    const amountNum = typeof data.amount !== "undefined" && data.amount !== null ? Number(data.amount) : undefined;
    if (typeof amountNum === "number" && (Number.isNaN(amountNum) || amountNum < 0)) {
      setError("amount" as any, { type: "manual", message: "Сумма должна быть числом >= 0" });
      return;
    }

    // определяем storeId:
    let storeId: number | null = null;
    if (isSuperadmin) {
      storeId = getStoreId(data.store);
    } else {
      storeId = currentUser?.store?.id ? Number(currentUser.store.id) : null;
    }
    const payload = {
      phone_number: phone,
      full_name: data.full_name ?? null,
    };

    dispatch(createClientReq(payload));
  };

  const handleCancel = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    reset({ phone_number: "", full_name: "", amount: undefined, store: null });

  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 600, height: 294 }}>
      <Typography variant="h6" mt={4} pb={2} textAlign="center" color={primary}>Создать клиента</Typography>
      <Box sx={{ mt: 2, width: "90%", margin: "auto" }}>
        <TextField
          label="Телефон номер"
          {...register("phone_number", { required: "Введите номер" })}
          error={!!errors.phone_number}
          helperText={errors.phone_number?.message as string}
          fullWidth sx={{ mb: 2 }}
        />

        <TextField
          label="Имя"
          {...register("full_name")}
          error={!!errors.full_name}
          helperText={errors.full_name?.message as string}
          fullWidth sx={{ mb: 2 }}
        />
        {isSuperadmin && (
          <Controller
            name="store"
            control={control}
            render={({ field }) => (
              <Autocomplete
                {...field}
                value={field.value ?? null}
                onChange={(_, v) => field.onChange(v)}
                options={stores}
                getOptionLabel={(opt) => opt?.name || `#${opt?.id}`}
                isOptionEqualToValue={(o, v) => o.id === v?.id}
                renderInput={(params) => (
                  <TextField {...params} label="Магазин" fullWidth sx={{ mb: 2 }} />
                )}
              />
            )}
          />
        )}
        <Container sx={{ display: "flex", gap: 1, flexDirection: "row", marginLeft: 4.9 }}>
          <Button variant="outlined" onClick={handleCancel} disabled={clientloading}
            sx={{ outline: 0, borderRadius: 2 }}>
            Отменить
          </Button>

          <Button type="submit" variant="contained" disabled={clientloading}
            sx={{ border: 0, outline: 0, borderRadius: 2 }}>
            {clientloading ? "Создаём..." : "Создать"}
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default CreateClientForm;
