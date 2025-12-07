import React, { useEffect, useRef, useState } from "react";
import {
    Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, IconButton, Menu, MenuItem, Button, Typography, TextField,
    Chip, Dialog, CircularProgress, Pagination, DialogTitle, DialogContent, List, Avatar, DialogActions, ListItem,
    Container, ListItemText
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useAppDispatch, useAppSelector } from "../hook";
import { fetchGamesReq, setCurrentGame, fetchParticipantsReq, activateReq, startReq, setGamePage, deleteGameReq } from "../Games/GameSlice";
import CreateGameForm from "../component/GameCard";
import { blueGrey, teal, grey } from '@mui/material/colors';
import {  useNavigate } from "react-router-dom";
import SearchIcon from '@mui/icons-material/Search';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import CheckIcon from '@mui/icons-material/Check';
import AutorenewIcon from '@mui/icons-material/Autorenew';

const statusColor = (status?: string) => {
    const s = (status ?? "").toLowerCase();
    if (s === "active") return "success";
    if (s === "draft" || s === "locked") return "default";
    if (s === "finished") return "secondary";
    return "primary";
};

// const ITEM_HEIGHT = 48;

const GameList: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const games = useAppSelector((s: any) => s.games?.list ?? []);
    const current = useAppSelector((s: any) => s.games?.current ?? null);
    // const total = useAppSelector((s: any) => s.games?.total ?? 0
    const page = useAppSelector((s: any) => s.games?.page ?? 1);
    const pageSize = useAppSelector((s: any) => s.games?.pageSize ?? 10);
    const loading = useAppSelector((s: any) => s.games?.loadingList ?? false);
    const count = useAppSelector((s: any) => (s.games ?? {}).count ?? 0);
    const winners = useAppSelector((s) => s.games?.winners ?? []);
    const participants = useAppSelector((s: any) => s.games?.participants ?? []);
    const loadingParticipants = useAppSelector((s: any) => s.games?.loadingParticipants ?? false);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [menuGame, setMenuGame] = useState<any | null>(null); // выбранная игра для меню
    const [gamemodal, setGamemodal] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [animating, setAnimating] = useState(false);
    const debounceRef = useRef<number | null>(null);
    const animateTimerRef = useRef<number | null>(null);
    const buttonColor = teal[800];
    const prizeColor = grey[50];
    const borColor = grey[300];
    const primary = blueGrey[800];

    useEffect(() => {
        dispatch(fetchGamesReq({ page, page_size: pageSize }));
    }, [dispatch]);

    useEffect(() => {
        // reset to first page on new query
        const targetPage = 1;
        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
        }
        debounceRef.current = window.setTimeout(() => {
            dispatch(setGamePage(targetPage));
            dispatch(fetchGamesReq({ page: targetPage, page_size: pageSize, search: query.trim() || undefined }));
        }, 400); // 400ms debounce

        return () => {
            if (debounceRef.current) {
                window.clearTimeout(debounceRef.current);
                debounceRef.current = null;
            }
        };
    }, [query, dispatch, pageSize]);


    useEffect(() => {
        // Если нет выбранной current игры — поставим первую
        if (!current && games.length > 0) {
            dispatch(setCurrentGame(games[0]));
            dispatch(fetchParticipantsReq({ gameId: games[0].id }));
        }
    }, [games, current, dispatch]);

    useEffect(() => {
        if (animating && !loadingParticipants && participants.length > 0) {
            // we got participants -> stop animation earlier
            if (animateTimerRef.current) {
                window.clearTimeout(animateTimerRef.current);
                animateTimerRef.current = null;
            }
            setAnimating(false);
        }
    }, [animating, loadingParticipants, participants]);

    // дебаунс поиска
    useEffect(() => {
        if (debounceRef.current) window.clearTimeout(debounceRef.current);
        debounceRef.current = window.setTimeout(() => {
            dispatch(fetchGamesReq({ page: 1, page_size: pageSize, search: query.trim() || undefined }));
        }, 400);
        return () => { if (debounceRef.current) window.clearTimeout(debounceRef.current); };
    }, [query, dispatch, pageSize]);

    const totalPages = Math.max(1, Math.ceil(count / pageSize));
    const handlePageChange = (_: any, value: number) => {
        dispatch(setGamePage(value));
        dispatch(fetchGamesReq({ page: value, page_size: pageSize }));
    };

    const handleRowClick = (g: any) => {
        dispatch(setCurrentGame(g));
        dispatch(fetchParticipantsReq({ gameId: g.id }));
    };

    const handleOpenMenu = (event: React.MouseEvent<HTMLElement>, g: any) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget);
        setMenuGame(g); // сохраняем игру, по которой открыли меню
    };

    const handleCloseMenu = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setAnchorEl(null);
        // setMenuGame(null);
    };

    const openInfo = () => {
        if (!menuGame) return;
        // fetch participants & winners for selectedGame
        dispatch(setCurrentGame(menuGame));
        dispatch(fetchParticipantsReq({ gameId: menuGame.id }));
        setInfoOpen(true);
        handleCloseMenu();
    };

    const closeInfo = () => {
        setInfoOpen(false);
    };

    const onRefresh = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        dispatch(fetchGamesReq({ page: 1, page_size: pageSize }));
        handleCloseMenu();
    };

    // вычисления прав на действия базируются на выбранной игре (menuGame)
    const canActivate = (g: any) => (g?.status ?? "").toLowerCase() !== "active";
    const canStart = (g: any) => (g?.status ?? "").toLowerCase() === "active"; // пример

    const onActivate = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!menuGame) return handleCloseMenu();
        dispatch(activateReq({ gameId: menuGame.id }));
        handleCloseMenu();
    };


    // const onStart = (e?: React.MouseEvent) => {
    //     e?.stopPropagation();
    //     if (!menuGame) return;
    //     // show animation
    //     setAnimating(true);
    //     // dispatch start
    //     dispatch(startReq({ gameId: menuGame.id }));
    //     // also fetch participants after start (saga probably does this)
    //     // fallback: stop animation after 6s if not stopped by participants load
    //     if (animateTimerRef.current) window.clearTimeout(animateTimerRef.current);
    //     animateTimerRef.current = window.setTimeout(() => {
    //         setAnimating(false);
    //         animateTimerRef.current = null;
    //     }, 8000) as unknown as number;

    //     handleCloseMenu();
    // };

    const onDelete = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (!menuGame) return;
        if (!window.confirm(`Удалить игру "${menuGame.name}" (id=${menuGame.id})?`)) {
            handleCloseMenu();
            return;
        }
        // dispatch delete action — добавьте deleteGameStart/deleteGameSaga в store
        dispatch(deleteGameReq(menuGame.id));
        handleCloseMenu();
    };

    return (
        <>
            <Container style={{
                width: 1300, padding: 0, display: "flex", flexDirection: "row",
                justifyContent: "space-between", paddingTop: 15
            }}>
                <Container style={{ width: 80 }}>
                    <Typography variant="h5" color={primary} sx={{ mr: 8 }}>
                        Игры
                    </Typography>
                </Container>
                <Container  >
                    <SearchIcon style={{
                        position: "absolute", top: 81.2, left: 1042, borderRadius: 3,
                        color: "gray", zIndex: 10, width: 30, height: 40, marginTop: -8,
                        backgroundColor: "white"
                    }} />

                    <TextField size="small" placeholder="Поиск" value={query} onChange={(e) => setQuery(e.target.value)}
                        sx={{ mb: 2, backgroundColor: "white", width: 300, ml: 85.3 }} />
                    <Button variant="contained" onClick={() => setGamemodal(true)} sx={{
                        float: "right", mb: 2, mr: -4, borderRadius: 2,
                        backgroundColor: buttonColor, width: 104, border: "none"
                    }}>
                        <AddRoundedIcon /> Создать
                    </Button>
                </Container>
            </Container>
            <TableContainer component={Paper} sx={{ mt: -0.2, overflow: "hidden" }}>
                <Table sx={{ marginLeft: 5 }}>
                    <TableHead >
                        <TableRow>
                            <TableCell sx={{ fontSize: 17.2, color: primary }} >N</TableCell>
                            <TableCell sx={{ fontSize: 17.2, color: primary }}>Название игры</TableCell>
                            <TableCell sx={{ fontSize: 17.2, color: primary }}>Магазин</TableCell>
                            <TableCell align="center" sx={{ fontSize: 17.2, color: primary, }}>Статус</TableCell>
                            <TableCell sx={{ fontSize: 17.2, color: primary }}>Призы</TableCell>
                            <TableCell sx={{ fontSize: 17.2, color: primary, }}>Действия</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {games.map((g: any, idx: number  ) => (
                            <TableRow key={g.id} onClick={()  => handleRowClick(g)} style={{ cursor: "pointer" }}>
                                <TableCell color={primary} sx={{ fontSize: 17.2, color: primary }}>{(page - 1) * pageSize + idx + 1}</TableCell>
                                <TableCell color={primary} sx={{ fontSize: 17.2, color: primary }}>{g.name}</TableCell>
                                <TableCell color={primary} sx={{ fontSize: 17.2, color: primary, }}>{g.store?.name ?? "—"}</TableCell>
                                <TableCell align="center" color={primary} sx={{ fontSize: 17.2, color: primary }}><Chip label={g.status} color={statusColor(g.status) as any} /></TableCell>
                                <TableCell color={primary} sx={{ fontSize: 17.2, color: primary }}>{(g.prizes || []).map((p: any) => p.name).join(", ")}</TableCell>
                                <TableCell>
                                    <IconButton onClick={(e) => handleOpenMenu(e, g)} onMouseDown={(e) => e.stopPropagation()}  sx={{
                                        "& .MuiPaper-root": {
                                            border: 0,
                                            outline: 0,
                                            boxShadow: "0px 2px 8px rgba(237, 223, 223, 0.15)",
                                            
                                        }
                                    }} >
                                        <MoreVertIcon />
                                    </IconButton>
                                <Menu anchorEl={anchorEl} open={Boolean(anchorEl) && menuGame?.id === g.id} onClick={handleCloseMenu}>
                                    <MenuItem onClick={openInfo}
                                        sx={{ ml: -1.2 }}><AnalyticsIcon />Info</MenuItem>
                                    <MenuItem onClick={onActivate} disabled={!canActivate(menuGame) || loading} sx={{ml:-1.4}}><CheckIcon/>
                                        {loading ? <CircularProgress size={14} /> : "Activate"}
                                    </MenuItem>
                                    <MenuItem onClick={() => { dispatch(startReq({ gameId: menuGame.id })); navigate(`/startpage?gameId=${menuGame.id}`) }} disabled={!canStart(menuGame) || loading} sx={{ ml: -1 }}><PlayCircleOutlineIcon />
                                        {loading ? <CircularProgress size={14} /> : "Start"}
                                    </MenuItem>
                                    <MenuItem onClick={onRefresh} disabled={loading} sx={{ml:-1.3}}><AutorenewIcon/>
                                        Obnovit
                                    </MenuItem>
                                    <MenuItem onClick={onDelete} disabled={loading} sx={{ color: "red", ml:-1.3 }}><DeleteOutlineIcon fontSize="small" />&nbsp;Удалить</MenuItem>
                                </Menu>
                            </TableCell>
                            </TableRow>
                        ))}
                </TableBody>
            </Table>
        </TableContainer >
            <Dialog open={infoOpen} onClose={closeInfo} maxWidth="sm">
                <Box sx={{ backgroundColor: prizeColor, overflow: "hidden" }}>
                    <DialogTitle sx={{ textAlign: "center", mt: 2, color: primary }}>Информация об игре {menuGame?.name ?? ""}</DialogTitle>
                    <DialogContent sx={{
                        width: 500, margin: "auto", backgroundColor: "white", border: 0.1, borderColor: borColor,
                        borderRadius: 3
                    }}>

                        <Typography sx={{ pt: 2, textAlign: "center" }}>Статус: {menuGame?.status ?? "—"}<Chip label={menuGame?.status} color={statusColor(menuGame?.status) as any} sx={{ marginLeft: 2 }} /></Typography>
                        <Typography textAlign="center" pt={1}>Магазин: {menuGame?.store?.name ?? "—"}</Typography>
                        <Typography textAlign="center" pt={1}>Участников (счёт): {participants?.length ?? 0} / {menuGame?.eligible_clients_count ?? "—"}</Typography>
                    </DialogContent>
                    <DialogContent sx={{ mt: -2 }}>
                        <Typography sx={{ mt: 2, textAlign: "center", fontSize: 19, pb: 1.3, color: primary }}>Призы:</Typography>
                        <List dense sx={{ border: 1, borderRadius: 3, width: 540, margin: "auto", borderColor: borColor, backgroundColor: "white" }}>
                            {(menuGame?.prizes ?? []).map((p: any) => (
                                <ListItem key={p.id} >
                                    <ListItemText primary={`${p.name} ${p.quantity ? `(x${p.quantity})` : ""}`} secondary={p.type} sx={{ textAlign: "center" }} />
                                </ListItem>
                            ))}
                        </List>
                    </DialogContent>
                    <DialogContent sx={{ overflowX: "hidden", mt: -3.3 }}>
                        <Typography sx={{ textAlign: "center", pt: 1, pb: 1.3, color: primary, fontSize: 20 }}>Участники:</Typography>
                        <Container sx={{
                            mt: 2, textAlign: " center", width: 545, border: 1, borderRadius: 3, borderColor: borColor,
                            margin: "auto", marginTop: 3, backgroundColor: "white"
                        }}>
                            {loadingParticipants ? <CircularProgress /> : (
                                <List dense sx={{ pt: 2 }}>
                                    {(participants ?? []).map((pt: any) => (
                                        <ListItem key={pt.id}>
                                            <Avatar sx={{ mr: 1 }}>{String(pt.full_name ?? pt.phone_number ?? "").slice(0, 1)}</Avatar>
                                            <ListItemText primary={pt.full_name ?? "—"} secondary={pt.phone_number} />
                                        </ListItem>
                                    ))}
                                    {(participants?.length ?? 0) === 0 && <Typography color="text.secondary">Участников нет</Typography>}
                                </List>
                            )}
                            <Typography sx={{ mt: 2 }}>Последние победители:</Typography>
                            <List dense>
                                {(winners ?? []).slice().reverse().map((w: any) => (
                                    <ListItem key={w.id}>
                                        <ListItemText primary={w.participant?.full_name ?? w.participant?.phone_number} secondary={w.prize?.name} /></ListItem>
                                ))}
                                {(winners?.length ?? 0) === 0 && <Typography color="text.secondary">Победителей нет</Typography>}
                            </List>
                        </Container>
                    </DialogContent>
                </Box>

                <DialogActions sx={{ position: "absolute", top: 0, left: 525 }}>
                    <Button onClick={closeInfo} sx={{ color: "black", fontSize: 18, backgroundColor: prizeColor }}>X</Button>
                </DialogActions>
            </Dialog >
            <Dialog open={animating} fullWidth maxWidth="xl" PaperProps={{ style: { background: "transparent", boxShadow: "none" } }}>
                <Box sx={{ position: "relative", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {/* простой пример — video tag; замените src на ваш файл/URL */}
                    <video autoPlay muted loop style={{ width: "100%", height: "100%", objectFit: "cover" }}>
                        <source src="/assets/spin wheel.mp4" type="video/mp4" />
                        {/* fallback — простая анимация: */}
                    </video>

                    <Box sx={{ position: "absolute", top: 16, right: 16 }}>
                        <Button variant="contained" onClick={() => setAnimating(false)}>Stop</Button>
                    </Box>
                </Box>
            </Dialog>

            <Dialog open={gamemodal} onClose={() => setGamemodal(false)} fullWidth >
                <Box p={2}>
                    <CreateGameForm onClose={() => setGamemodal(false)} />
                    <Box mt={2} textAlign="right">
                        <Button onClick={() => setGamemodal(false)} sx={{
                            position: "absolute", top: 5, left: 525, right: 0,
                            fontSize: 20, color: "black", backgroundColor: "white"
                        }}>X</Button>
                    </Box>
                </Box>
            </Dialog>
            <Box display="flex" justifyContent="center" mt={2}>
                <Pagination count={totalPages} page={page} onChange={handlePageChange} />
            </Box>

        </>
    );
};

export default GameList;

