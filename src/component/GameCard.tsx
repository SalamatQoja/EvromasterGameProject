
import React, { useEffect, useState, useRef } from "react";
import { Box, TextField, Button, Typography,  MenuItem, FormControlLabel, Checkbox, IconButton, Autocomplete } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../hook";
import { createGameReq } from "../Games/GameSlice";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { getStoresApi } from "../Api/Api"; // ваш API fetch для магазинов'i
// import { BASE_URL } from "../Api/Api";

type StoreInfo = { id: number; name: string; address?: string };
type FormValues = {
    store: StoreInfo | null;
    name: string;
    description?: string;
    all_clients: boolean;
    from_bonus?: number | null;
    to_bonus?: number | null;
    prizes: { name: string; type: string; quantity: number; image?: string | null }[];
};

const prizeTypes = [
    { value: "money", label: "Деньги" },
    { value: "bonus", label: "Бонусы" },
    { value: "physical", label: "Физический товар" },
];

type Props = {
    onClose?: () => void;              // вызывается при отмене/закрытии
    onCreated?: (gameId: number) => void; // опционально — родитель может обработать переход в GameDetail
};

export const CreateGameForm: React.FC<Props> = ({ onCreated }) => {
    const dispatch = useAppDispatch();

    const { control, register, handleSubmit, watch,  reset } = useForm<FormValues>({
        defaultValues: {
            store: null,
            name: "",
            description: "",
            all_clients: true,
            from_bonus: null,
            to_bonus: null,
            prizes: [{ name: "", type: "money", quantity: 1, image: "" }],
        },
    });

    const prizesField = useFieldArray({ control, name: "prizes" });
    const created = useAppSelector((s: any) => s.games?.current ?? null);
    const loading = useAppSelector((s: any) => s.games?.loading ?? false);
    const error = useAppSelector((s: any) => s.games?.error ?? null);
    const [storeOptions, setStoreOptions] = useState<StoreInfo[]>([]);
    const [storeOpen, setStoreOpen] = useState(false);
    const [storeInput, setStoreInput] = useState("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    // store current prize index for which we open file picker
    // const [currentPrizeIdx, setCurrentPrizeIdx] = useState<number | null>(null);
    // optional loading indicator per-prize
    // const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

    useEffect(() => {
        let active = true;
        if (!storeOpen) return;
        const t = setTimeout(() => {
            (async () => {
                try {
                    const res = await getStoresApi(storeInput || undefined, 20); // ожидается массив
                    if (!active) return;
                    setStoreOptions(Array.isArray(res) ? res : (res ?? []));
                } catch (e) {
                    if (active) setStoreOptions([]);
                    console.warn("getStoresApi error", e);
                }
            })();
        }, 300);
        return () => { active = false; clearTimeout(t); };
    }, [storeOpen, storeInput]);

    // при создании игры — если backend вернул current game (created) — вызываем onCreated и ресетим форму
    useEffect(() => {
        if (created && typeof created.id === "number" && created.id > 0) {
            onCreated?.(created.id);
            reset({
                store: null, name: "", description: "", all_clients: true, from_bonus: null, to_bonus: null,
                prizes: [{ name: "", type: "money", quantity: 1, image: "" }]
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [created]);

    const allClients = watch("all_clients");

    const onSubmit = (data: FormValues) => {
        const payload: any = {
            store: data.store?.id ?? null,
            name: data.name,
            description: data.description ?? null,
            all_clients: data.all_clients,
            from_bonus: data.all_clients ? null : data.from_bonus ?? null,
            to_bonus: data.all_clients ? null : data.to_bonus ?? null,
            prizes: data.prizes.map((p, idx) => ({ name: p.name, type: p.type, quantity: p.quantity, ordering: idx + 1, image: p.image || null })),
        };
        dispatch(createGameReq(payload));
        console.log("create game payload:", payload);
    };

    const handleCancel = (e?: React.MouseEvent) => {
        e?.preventDefault();
        e?.stopPropagation();
        reset({
            store: null, name: "", description: "", all_clients: true, from_bonus: null, to_bonus: null,
            prizes: [{ name: "", type: "money", quantity: 1, image: "" }]
        });
    };
    // --- utils / inside your component file ---

    // const UPLOAD_URL = "https://xaliq-danaligi.uz:8000/game-api/ga"; // <-- O'zgartiring: backenddagi haqiqiy upload endpoint

    // async function uploadFileGetUrl(file: File): Promise<string> {
    //     // prepare form data
    //     const form = new FormData();
    //     // many backends expect field name "file" or "image" — try "file" first
    //     form.append("file", file);

    //     // if your backend expects additional fields, append them:
    //     // form.append("some_field", "value");

    //     const token = localStorage.getItem("accessToken")?.replace(/(^"|"$)/g, "") ?? null;

    //     const headers: Record<string, string> = {};
    //     if (token) headers["Authorization"] = `Bearer ${token}`;

    //     const res = await fetch(UPLOAD_URL, {
    //         method: "POST",
    //         headers, // DO NOT set Content-Type; browser sets multipart boundary automatically
    //         body: form,
    //     });

    //     if (!res.ok) {
    //         const text = await res.text();
    //         throw new Error(`Upload failed ${res.status}: ${text}`);
    //     }

    //     // try parse json if possible
    //     const body = await res.json().catch(() => null);

    //     // try many possible fields that backend might return
    //     const candidates = [
    //         body?.url,
    //         body?.image,
    //         body?.fileUrl,
    //         body?.data?.url,
    //         body?.data?.fileUrl,
    //         body?.result?.url,
    //         body?.path,
    //         body?.file?.url,
    //     ];

    //     const found = candidates.find(Boolean);
    //     if (found) return String(found);

    //     // if backend returns plain string (url)
    //     if (typeof body === "string" && body.startsWith("http")) return body;

    //     // fallback: if backend returns uploaded file id, build URL (custom)
    //     // e.g. body.id -> `/media/${body.id}` — adapt if you know pattern

    //     throw new Error("Upload succeeded but response didn't contain file URL. Response: " + JSON.stringify(body));
    // }
    // imports at top if needed
    // const TRY_ENDPOINTS = [
    //     "/game-api/uploads/",
    //     "/game-api/media/",
    //     "/media/upload/",
    //     "/api/upload/",
    // ];

    // async function tryUploadToEndpoint(fullUrl: string, form: FormData, token?: string) {
    //     const headers: Record<string, string> = {};
    //     if (token) headers["Authorization"] = `Bearer ${token}`;
    //     // Do not set Content-Type — browser sets boundary for multipart
    //     const res = await fetch(fullUrl, { method: "POST", headers, body: form });
    //     if (!res.ok) {
    //         const txt = await res.text().catch(() => "");
    //         throw new Error(`Upload to ${fullUrl} failed ${res.status}: ${txt}`);
    //     }
    //     const body = await res.json().catch(() => null);
    //     return body;
    // }

    /**
     * Attempts multiple likely endpoints and returns the uploaded file URL.
     * - file: File to upload
     * - baseUrl: your BASE_URL (e.g. https://xaliq-danaligi.uz:8000)
     */
    // async function uploadFileGetUrl(file: File, baseUrl: string): Promise<string> {
    //     const token = localStorage.getItem("accessToken")?.replace(/(^"|"$)/g, "") ?? undefined;
    //     const form = new FormData();
    //     // try common field names; if your backend expects `image` change accordingly
    //     form.append("file", file);
    //     // also append image field name just in case backend expects 'image'
    //     // form.append("image", file);

    //     // try each endpoint until one works
    //     let lastErr: any = null;
    //     for (const ep of TRY_ENDPOINTS) {
    //         const full = `${baseUrl.replace(/\/$/, "")}${ep}`;
    //         try {
    //             const body = await tryUploadToEndpoint(full, form, token);
    //             // try to find URL in common places
    //             if (!body) throw new Error("Empty response body");
    //             const candidates = [
    //                 body?.url,
    //                 body?.image,
    //                 body?.fileUrl,
    //                 body?.data?.url,
    //                 body?.data?.fileUrl,
    //                 body?.result?.url,
    //                 body?.path,
    //                 body?.file?.url,
    //                 body?.file_url,
    //                 body?.data,
    //             ];
    //             const found = candidates.find(Boolean);
    //             if (found) return String(found);
    //             // sometimes backend returns plain { "id": 123, "path": "/media/123.jpg" }
    //             if (body?.path) return `${baseUrl.replace(/\/$/, "")}${body.path}`;
    //             // sometimes returns direct string
    //             if (typeof body === "string" && body.startsWith("http")) return body;
    //             // otherwise throw to try next endpoint
    //             throw new Error("No file url in response: " + JSON.stringify(body));
    //         } catch (err) {
    //             lastErr = err;
    //             // continue to next endpoint
    //         }
    //     }
    //     throw lastErr ?? new Error("All upload endpoints failed");
    // }

    // async function uploadFileToServer(file: File): Promise<string> {
    //     const token = localStorage.getItem("accessToken")?.replace(/(^"|"$)/g, "") ?? null;
    //     const form = new FormData();
    //     // change 'image' -> 'file' if backend expects 'file'
    //     form.append("image", file);

    //     const res = await fetch(UPLOAD_URL, {
    //         method: "POST",
    //         headers: token ? { "Authorization": `Bearer ${token}` } : undefined,
    //         body: form,
    //         // credentials: 'include' // uncomment only if backend uses cookie auth
    //     });

    //     if (!res.ok) {
    //         const txt = await res.text().catch(() => "");
    //         throw new Error(`Upload failed ${res.status}: ${txt}`);
    //     }

    //     // parse JSON (most backends return JSON)
    //     const body = await res.json().catch(() => null);

    //     // try common response fields
    //     const candidates = [
    //         body?.url, body?.image, body?.fileUrl, body?.file_url, body?.data?.url, body?.path, body?.file?.url
    //     ];
    //     const found = candidates.find(Boolean);
    //     if (found) return String(found);

    //     // if backend returns path like "/media/abc.jpg", build full url
    //     if (body?.path && typeof body.path === "string") return `${BASE_URL.replace(/\/$/, "")}${body.path}`;

    //     // sometimes backend returns plain string
    //     if (typeof body === "string" && body.startsWith("http")) return body;

    //     throw new Error("Upload succeeded but server response doesn't contain file URL: " + JSON.stringify(body));
    // }



    /** Called when user clicks "Upload" button for prize index i */
    // const handleOpenFilePicker = (i: number) => {
    //     setCurrentPrizeIdx(i);
    //     if (fileInputRef.current) {
    //         fileInputRef.current.value = ""; // reset to allow same-file reselect
    //         fileInputRef.current.click();
    //     }
    // };

    // /** File input change handler */
    // const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    //     const files = e.target.files;
    //     const idx = currentPrizeIdx; // state you set when opening file picker
    //     if (!files || files.length === 0 || idx === null) return;
    //     const file = files[0];

    //     try {
    //         setUploadingIdx(idx);
    //         const url = await uploadFileToServer(file); // BASE_URL from your env
    //         setValue(`prizes.${idx}.image` as const, url, { shouldDirty: true, shouldTouch: true });
    //     } catch (err: any) {
    //         console.error("Upload error", err);
    //         // show toast or set form error for this prize image:
    //         setError?.(`prizes.${idx}.image` as any, { type: "server", message: err.message ?? "Upload failed" });
    //     } finally {
    //         setUploadingIdx(null);
    //         setCurrentPrizeIdx(null);
    //     }
    // };


    /** Optional: clear image for prize i */
    // const handleClearImage = (i: number) => {
    //     setValue(`prizes.${i}.image` as const, "", { shouldDirty: true, shouldTouch: true });
    // };


    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 540, margin: "auto", mt: 3 }}>
            <Typography variant="h6" mb={3} style={{ color: "grey", textAlign: "center" }}>Создать игру</Typography>

            <Controller
                name="store"
                control={control}
                render={({ field }) => (
                    <Autocomplete
                        {...field}
                        value={field.value}
                        onChange={(_, v) => field.onChange(v)}
                        inputValue={storeInput}
                        onInputChange={(_, v) => setStoreInput(v)}
                        open={storeOpen}
                        onOpen={() => setStoreOpen(true)}
                        onClose={() => setStoreOpen(false)}
                        options={storeOptions}
                        getOptionLabel={(o) => (o ? `${o.name} (${o.id})` : "")}
                        isOptionEqualToValue={(option, value) => option?.id === value?.id}
                        renderInput={(params) => <TextField {...params} label="Магазин" required />}
                        sx={{ mb: 2 }}
                    />
                )}
            />

            <TextField label="Название игры" {...register("name", { required: true })} fullWidth sx={{ mb: 2 }} />
            <TextField label="Описание" {...register("description")} fullWidth sx={{ mb: 2 }} />

            <FormControlLabel
                control={
                    <Controller
                        name="all_clients"
                        control={control}
                        render={({ field }) => <Checkbox {...field} checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                    />
                }
                label="Все клиенты"
            />

            {!allClients && (
                <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <TextField type="number" label="От (баллы)" {...register("from_bonus", { valueAsNumber: true })} />
                    <TextField type="number" label="До (баллы)" {...register("to_bonus", { valueAsNumber: true })} />
                </Box>
            )}

            <Box mb={2}>
                <Typography variant="subtitle1">Призы</Typography>
                {prizesField.fields.map((f, i) => (
                    <Box key={f.id} sx={{ display: "flex", gap: 1, alignItems: "center", mb: 1 }}>
                        <TextField label="Название приза" {...register(`prizes.${i}.name` as const, { required: true })} />
                        <TextField select label="Тип" defaultValue={f.type ?? "money"} {...register(`prizes.${i}.type` as const)}>
                            {prizeTypes.map(pt => <MenuItem key={pt.value} value={pt.value}>{pt.label}</MenuItem>)}
                        </TextField>
                        <TextField type="number" label="Количество" defaultValue={f.quantity ?? 1}
                            {...register(`prizes.${i}.quantity` as const, { valueAsNumber: true })} sx={{ width: 120 }} />
                        {/* <TextField label="Image URL" {...register(`prizes.${i}.image` as const)} sx={{ width: 220 }} /> */}
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            {/* hidden file input (single shared) */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                style={{ display: "none" }}
                                // onChange={handleFileChange}
                            />
                            
                            {(() => {
                                const val = (watch(`prizes.${i}.image` as const) ?? "") as string | null;
                                if (val) {
                                    return (
                                        <img
                                            src={val}
                                            alt={`prize-${i}`}
                                            style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 6, border: "1px solid #eee" }}
                                        />
                                    );
                                }
                                return (
                                    <Box sx={{
                                        width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center",
                                        backgroundColor: "#fafafa", border: "1px dashed #ddd", borderRadius: 1
                                    }}>
                                        <Typography variant="caption">No image</Typography>
                                    </Box>
                                );
                            })()}

                            {/* <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                                <Button size="small" variant="outlined" onClick={() => handleOpenFilePicker(i)} disabled={uploadingIdx === i}>
                                    {uploadingIdx === i ? <CircularProgress size={14} /> : "Upload"}
                                </Button>
                                <Button size="small" variant="text" color="error" onClick={() => handleClearImage(i)}>
                                    Clear
                                </Button>
                            </Box> */}
                        </Box>
                        <IconButton onClick={() => prizesField.remove(i)} aria-label="remove prize"><DeleteOutlineIcon sx={{ color: "red", fontSize: 29 }} /></IconButton>
                    </Box>
                ))}
                <Button variant="contained" sx={{ backgroundColor: "green", marginLeft: 45, width: 178.8, mt: 2 }} startIcon={<AddIcon />} onClick={() =>
                    prizesField.append({ name: "", type: "money", quantity: 1, image: "" })}>Добавить приз</Button>
            </Box>

            <Box mt={2} display="flex" gap={1} ml={31} >
                <Button type="button" variant="outlined" onClick={handleCancel} disabled={loading}
                    sx={{ width: 105, pr: 2, fontSize: 13 }}>Отменить</Button>
                <Button type="submit" variant="contained" disabled={loading} sx={{ width: 184 }}>
                    <AddIcon />
                    {loading ? "Создаётся..." : "Создать игру"}
                </Button>
            </Box>

            {error && <Typography color="error" sx={{ mt: 1 }}>{String(error)}</Typography>}
        </Box>
    );
};

export default CreateGameForm;

