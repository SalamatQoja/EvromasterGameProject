import React, { useEffect, useState, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../hook";
import { fetchClientsReq, setClientsPage, clearBonusesReq, deleteClientStart } from "../Clients/ClientSlice";
import {
    Table, TextField, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, Pagination, Box, CircularProgress, Typography, Button, Dialog, IconButton, DialogContent, DialogTitle, DialogActions,
    Container, Stack
} from "@mui/material";
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { blueGrey, teal } from '@mui/material/colors';
import "../Css/client.css"
import CreateClientForm from "./ClientsPage";
import CreatePurchaseForm from "./PurchasePage";
import SearchIcon from '@mui/icons-material/Search';
import { notify } from "../Notification/NotificationSlice";


const ClientsList: React.FC = () => {
    const dispatch = useAppDispatch();
    const items = useAppSelector((s: any) => (s.clients ?? {}).client ?? []);
    const loading = useAppSelector((s: any) => (s.clients ?? {}).loading ?? false);
    const count = useAppSelector((s: any) => (s.clients ?? {}).count ?? 0);
    const page = useAppSelector((s: any) => (s.clients ?? {}).page ?? 1);
    const pageSize = useAppSelector((s: any) => (s.clients ?? {}).pageSize ?? 20);
    const currentUser = useAppSelector((s: any) => s.Authorzitaion?.user);
    // const isSuperadmin = currentUser?.role === "superadmin";
    // const userStoreId = currentUser?.store?.id ?? null;
    const [query, setQuery] = useState("");
    const debounceRef = useRef<number | null>(null);
    const [selectedClient, setSelectedClient] = useState<any | null>(null);
    const [gamemodal, setGamemodal] = useState(false);
    const [purchasemodal, setPurchasemodal] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [pendingStoreId, setPendingStoreId] = useState<number | null>(null);
    const [pendingStoreName, setPendingStoreName] = useState<string | null>(null);
    const buttonColor = teal[800];
    const primary = blueGrey[800];

    useEffect(() => {
        dispatch(fetchClientsReq({ page, page_size: pageSize }));
    }, [dispatch]);


    useEffect(() => {
        // reset to first page on new query
        const targetPage = 1;
        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
        }
        debounceRef.current = window.setTimeout(() => {
            dispatch(setClientsPage(targetPage));
            dispatch(fetchClientsReq({ page: targetPage, page_size: pageSize, search: query.trim() || undefined }));
        }, 400); // 400ms debounce

        return () => {
            if (debounceRef.current) {
                window.clearTimeout(debounceRef.current);
                debounceRef.current = null;
            }
        };
    }, [query, dispatch, pageSize]);

    const totalPages = Math.max(1, Math.ceil(count / pageSize));
    const handlePageChange = (_: any, value: number) => {
        dispatch(setClientsPage(value));
        dispatch(fetchClientsReq({ page: value, page_size: pageSize }));
    };

    // const openConfirm = (storeId: number, storeName: string) => {
    //     setPendingStoreId(storeId);
    //     setPendingStoreName(storeName);
    //     setDialogOpen(true);
    // };



    const handleClearBonuses = (client: any) => {
        const storeId = client?.stores?.[0]?.id ?? currentUser?.store?.id;
        if (!storeId) {
            dispatch(notify({ message: "Не найден магазин для сброса бонусов", variant: "error" }));
            return;
        }
        if (!window.confirm(`Сбросить бонусы клиента ${client.full_name ?? client.phone_number}?`))
            return;
        dispatch(clearBonusesReq({ store_id: storeId }));
    };

    const handleDelete = (client: any) => {
        const message = `Удалить клиента ${client.full_name ?? client.phone_number} (id=${client.id})? Это действие необратимо.`;
        if(!window.confirm(message)) return;
        // if (!window.confirm(`Удалить клиента ${client.full_name ?? client.phone_number} (id=${client.id})? Это действие необратимо.`)) return;
        dispatch(deleteClientStart(client.id));
    };

    const handleAddPurchase = (client: any) => {
        setSelectedClient(client);
        setPurchasemodal(true);
    };

    return (
        <Box >
            {loading && <CircularProgress />}

            {!loading && items.length === 0 && <div>Нет клиентов</div>}

            {!loading && items.length > 0 && (
                <>
                    {/* ==== HEADER ==== */}
                    <Container
                        sx={{
                            display: "flex",
                            flexDirection: "row",
                            justifyContent: "space-between",
                            mt: 1.7,
                        }}
                    >
                        <Container sx={{ marginLeft: -68, mt: 3 }}>
                            <Typography variant="h5" color={primary}>
                                Клиенты
                            </Typography>
                        </Container>
                        <Container
                            sx={{
                                height: 40,
                                display: "flex",
                                flexDirection: "row",
                                gap: 1,
                                position: "absolute",
                                top: 85,
                                right: 0,
                                left: 1018
                            }}
                        >
                            <SearchIcon style={{
                                position: "absolute", top: 8, left: -7, borderRadius: 3,
                                color: "gray", zIndex: 10, width: 30, height: 40, marginTop: -8,
                                backgroundColor: "white"
                            }} />
                            <TextField
                                size="small"
                                placeholder="Поиск клиента"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                sx={{ width: 330, backgroundColor: "white" }}
                                InputProps={{
                                    endAdornment: query && (
                                        <IconButton onClick={() => setQuery("")}>
                                            {/* <ClearIcon /> */}
                                        </IconButton>
                                    ),
                                }}
                            />

                            <Button
                                variant="contained"
                                onClick={() => setGamemodal(true)}
                                sx={{
                                    width: 110, borderRadius: 2.5, border: "none", outline: 0,
                                    backgroundColor: buttonColor
                                }}
                            >
                                <PersonAddIcon sx={{ mr: 0.5 }} /> Создать
                            </Button>
                        </Container>
                    </Container>

                    {/* ==== TABLE ==== */}
                    <TableContainer component={Paper} sx={{ mt: 2.5, overflow: "hidden" }}>
                        <Table sx={{ marginLeft: 2 }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell style={{ color: primary, fontSize: 17.3 }}>N</TableCell>
                                    <TableCell style={{ color: primary, fontSize: 17.3 }}>Телефон номер</TableCell>
                                    <TableCell style={{ color: primary, fontSize: 17.3 }}>Имя</TableCell>
                                    <TableCell style={{ color: primary, fontSize: 17.3 }}>Покупок (всего)</TableCell>
                                    <TableCell style={{ color: primary, fontSize: 17.3 }}>Магазины / Бонусы</TableCell>
                                    <TableCell style={{ color: primary, fontSize: 17.3 }}>Действия</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.map((c: any) => (
                                    <TableRow key={c.id} >
                                        <TableCell sx={{ fontSize: 17, color: primary }}>{c.id}</TableCell>
                                        <TableCell sx={{ fontSize: 17, color: primary }}>{c.phone_number}</TableCell>
                                        <TableCell sx={{ fontSize: 17, color: primary }}>{c.full_name ?? "-"}</TableCell>
                                        <TableCell sx={{ fontSize: 17, color: primary }}>
                                            {c.global_summary?.purchases_count ?? 0} /{" "}
                                            {c.global_summary?.total_spent ?? 0}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: 17, color: primary }}>
                                            {c.stores?.length ? (
                                                c.stores.map((s: any) => (
                                                    <Box key={s.id} mb={1}>
                                                        {s.name} — бонусы: {s.current_bonuses} (покупок: {s.purchases_count})
                                                    </Box>
                                                ))
                                            ) : (
                                                "-"
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" ml={-1} >
                                                <Button
                                                    variant="text"
                                                    size="small"
                                                    onClick={() => handleAddPurchase(c)}
                                                    sx={{ border: 0, color: "green", backgroundColor: 'white', borderRadius: 0, outline: 0 }}
                                                >
                                                    <ShoppingCartIcon />
                                                    Покупка
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    color="error"
                                                    size="small"
                                                    onClick={() => handleDelete(c)}
                                                    sx={{
                                                        border: 0, borderColor: "white", backgroundColor: "white",
                                                        outline: 0
                                                    }}
                                                >
                                                    <DeleteOutlineIcon />
                                                </Button>
                                                <Button
                                                    variant="outlined"

                                                    onClick={() => handleClearBonuses(c)}
                                                    sx={{
                                                        width: 159, height: 33,border: 0,
                                                        fontSize:14, ml: -2.1
                                                    }}
                                                >
                                                    Сброс бонусов
                                                </Button>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Box display="flex" justifyContent="center" mt={2}>
                        <Pagination count={totalPages} page={page} onChange={handlePageChange} />
                    </Box>
                    {/* ==== CREATE CLIENT MODAL ==== */}
                    <Dialog open={gamemodal} onClose={() => setGamemodal(false)} sx={{ overflowY: "hidden" }}>
                        <Box sx={{ width: 315}}>
                            <CreateClientForm onClose={() => setGamemodal(false)} />
                            <Button
                                onClick={() => setGamemodal(false)}
                                sx={{
                                    position: "absolute",
                                    right: -8,
                                    top: 8,
                                    fontSize: 16,
                                    color: "black",
                                    backgroundColor: "white"
                                }}
                            >
                                X
                            </Button>
                        </Box>
                    </Dialog>
                    {/* ==== CREATE PURCHASE MODAL ==== */}
                    <Dialog open={purchasemodal} onClose={() => setPurchasemodal(false)}>
                        <Box p={2}>
                            <CreatePurchaseForm
                                client={selectedClient}
                                onClose={() => setPurchasemodal(false)}
                            />
                            <Button
                                onClick={() => setPurchasemodal(false)}
                                sx={{
                                    position: "absolute",
                                    right: 8,
                                    top: 8,
                                    fontSize: 16,
                                    color: "black",
                                }}
                            >
                                X
                            </Button>
                        </Box>
                    </Dialog>
                </>
            )}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
                <DialogTitle>Подтвердите сброс бонусов</DialogTitle>
                <DialogContent>
                    <div>
                        Вы действительно хотите сбросить бонусы в магазине:{" "}
                        <b>{pendingStoreName}</b> ?
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Отмена</Button>
                    <Button
                        color="error"
                        onClick={() => {
                            if (pendingStoreId) {
                                dispatch(clearBonusesReq({ store_id: pendingStoreId }));
                                setDialogOpen(false);
                            }
                        }}
                    >
                        Подтвердить
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ClientsList;
