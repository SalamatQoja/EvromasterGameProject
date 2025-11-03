
// // src/Games/GameDetail.tsx
// import React, { useEffect, useRef, useState } from "react";
// import {
//     Box,
//     Typography,
//     Chip,
//     Button,
//     CircularProgress,
//     List,
//     ListItem,
//     ListItemText,
//     Divider,
//     Avatar,
//     Stack,
//     Paper,
//     Table,
//     TableHead,
//     TableRow,
//     TableCell,
//     TableBody,
//     TableContainer,
//     Tab, Menu,
//     IconButton
// } from "@mui/material";
// import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
// import PersonAddIcon from '@mui/icons-material/PersonAdd';
// import { useAppDispatch, useAppSelector } from "../hook";
// import {
//     activateReq,
//     startReq,
//     drawReq,
//     nextReq,
//     fetchParticipantsReq,
//     setCurrentGame
// } from "../Games/GameSlice";
// import CreateGameForm from "./GameCard";
// import MoreVertIcon from '@mui/icons-material/MoreVert';
// // import { blue } from "@mui/material/colors";
// import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

// type Props = { gameId: number };

// const ITEM_HEIGHT = 48;

// const statusColor = (status?: string) => {
//     const s = (status ?? "").toLowerCase();
//     if (s === "active") return "success";
//     if (s === "locked" || s === "draft") return "default";
//     if (s === "finished") return "secondary";
//     return "primary";
// };

// export const GameDetail: React.FC<Props> = ({ gameId }) => {
//     const dispatch = useAppDispatch();
//     const current = useAppSelector((s: any) => s.games?.current ?? null);
//     const participants = useAppSelector((s: any) => s.games?.participants ?? []);
//     // const participantsCount = useAppSelector((s: any) => s.games?.participantsCount ?? 0);
//     const games = useAppSelector((s: any) => s.games?.list ?? []);
//     const winners = useAppSelector((s: any) => s.games?.winners ?? []);
//     const loading = useAppSelector((s: any) => s.games?.loading ?? false);
//     const error = useAppSelector((s: any) => s.games?.error ?? null);
//     const [gamemodal, setGamemodal] = useState(false);
//     // const [buttonrow, setButtonrow] = useState(false);
//     const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
//     const [openMenuId, setOpenMenuId] = useState<number | null>(null);

//     const open = Boolean(anchorEl);
//     const [index, setIndex] = useState(0);
//     const [animating, setAnimating] = useState(false);
//     const intervalRef = useRef<number | null>(null);

//     useEffect(() => {

//         if (!current && current.length > 0) {
//             dispatch(setCurrentGame(games[0]))
//             dispatch(fetchParticipantsReq({ gameId: games[0].id }));

//         }
//     }, [gameId, current, dispatch]);

//     // useEffect(() => {
//     //     if (!gameId) return;
//     //     dispatch(fetchParticipantsReq({ gameId }));
//     // }, [dispatch, gameId]);

//     // const startCycling = () => {
//     //     if (!participants || participants.length === 0) return;
//     //     setAnimating(true);
//     //     if (intervalRef.current) window.clearInterval(intervalRef.current);
//     //     let i = 0;
//     //     intervalRef.current = window.setInterval(() => {
//     //         i = (i + 1) % participants.length;
//     //         setIndex(i);
//     //     }, 80) as unknown as number;
//     // };

//     // const stopCyclingToWinner = (winnerParticipantId?: number) => {
//     //     if (intervalRef.current) {
//     //         window.clearInterval(intervalRef.current);
//     //         intervalRef.current = null;
//     //     }
//     //     if (!participants || participants.length === 0) {
//     //         setAnimating(false);
//     //         return;
//     //     }
//     //     const finalIndex = winnerParticipantId ? participants.findIndex((p: any) => p.id === winnerParticipantId) : index;
//     //     let steps = 18;
//     //     let curr = index;
//     //     const dec = () => {
//     //         if (steps <= 0) {
//     //             setIndex(finalIndex >= 0 ? finalIndex : 0);
//     //             setAnimating(false);
//     //             return;
//     //         }
//     //         curr = (curr + 1) % participants.length;
//     //         setIndex(curr);
//     //         steps--;
//     //         setTimeout(dec, 80 + (20 * (18 - steps)));
//     //     };
//     //     dec();
//     // };
//     const startCycling = () => {
//         if (!participants || participants.length === 0) return;
//         setAnimating(true);
//         if (intervalRef.current) window.clearInterval(intervalRef.current);
//         let i = 0;
//         intervalRef.current = window.setInterval(() => {
//             i = (i + 1) % participants.length;
//             setIndex(i);
//         }, 80) as unknown as number;
//     };
//     const stopCyclingToWinner = (winnerParticipantId?: number) => {
//         if (intervalRef.current) {
//             window.clearInterval(intervalRef.current);
//             intervalRef.current = null;
//         }
//         if (!participants || participants.length === 0) {
//             setAnimating(false);
//             return;
//         }
//         const finalIndex = winnerParticipantId ? participants.findIndex((p: any) => p.id === winnerParticipantId) : index;
//         let steps = 18;
//         let curr = index;
//         const dec = () => {
//             if (steps <= 0) {
//                 setIndex(finalIndex >= 0 ? finalIndex : 0);
//                 setAnimating(false);
//                 return;
//             }
//             curr = (curr + 1) % participants.length;
//             setIndex(curr);
//             steps--;
//             setTimeout(dec, 80 + (20 * (18 - steps)));
//         };
//         dec();
//     };

//     const winnersFromStore = useAppSelector((s: any) => s.games?.winners ?? []);
//     useEffect(() => {
//         if (!animating) return;
//         const last = winnersFromStore[winnersFromStore.length - 1];
//         if (last && last.participant) {
//             stopCyclingToWinner(last.participant.id);
//         }
//     }, [winnersFromStore]);

//     useEffect(() => {
//         // если modal открыт и current (созданная игра) поменялась — закроем modal и выберем current
//         if (gamemodal && current) {
//             setGamemodal(false);
//             // participants загрузятся из effect выше (если в саге после create есть fetch)
//             dispatch(fetchParticipantsReq({ gameId: current.id }));
//         }
//     }, [current, gamemodal, dispatch]);

//     const handleActivate = (gameId: number) => {
//         // if (!gameId) return;
//         dispatch(activateReq({ gameId }));
//     };

//     const handleStart = (gameId: number) => {
//         // if (!gameId) return;
//         dispatch(startReq({ gameId }));
//     };

//     const handleDraw = (gameId: number) => {
//         if (!participants || participants.length === 0) return alert("Нет участников");
//         if (animating) return;
//         startCycling();
//         dispatch(drawReq({ gameId }));
//     };

//     const handleNext = (gameId: number) => {
//         // if (!gameId) return;
//         dispatch(nextReq({ gameId }));
//     };

//     const handleSelectRow = (gameId: any) => {
//         dispatch(setCurrentGame(gameId));
//         dispatch(fetchParticipantsReq({ gameId: gameId.id }));
//     };

//     const handleGame = () => {
//         setGamemodal(true);
//     };

//     const handleClick = (event: React.MouseEvent<HTMLElement>) => {
//         setAnchorEl(event.currentTarget);
//     };

//     const handleMenuClose = () => {
//         setAnchorEl(null);
//         setOpenMenuId(null);
//     };


//     // const handleButton = () => {
//     //     setButtonrow(true);
//     // };

//     const handleClose = () => {
//         setAnchorEl(null);
//     };

//     const game = current && current.id === gameId ? current : null;
//     const status = (game?.status ?? "").toLowerCase();
//     const isActive = status === "active";
//     const isLocked = status === "locked" || status === "draft";

//     const currentDisplayed = participants[index];

//     // if (!games || games.length === 0) {
//     //     return <Typography sx={{ p: 2 }}>Игры не найдены.</Typography>;
//     // }

//     return (
//         <Box sx={{ p: 2 }}>
//             {/* <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}> */}
//             {/* <Box>
//                     <Typography variant="h5">{game?.name ?? "— Название игры —"}</Typography>
//                     <Typography variant="body2" color="text.secondary">
//                         Магазин: {game?.store?.name ?? "— не задан —"}
//                     </Typography>
//                 </Box> */}
//             <Typography variant="h5" color="gray" sx={{ textAlign: "start" }}><SportsEsportsIcon style={{ color: "black", paddingRight: 10, fontSize: 27 }} />Игры</Typography>
//             <Button variant="contained" onClick={handleGame} style={{
//                 position: "absolute", right: 32, bottom: 600, border: "none", outline: "none",
//                 borderRadius: 13
//             }}><SportsEsportsIcon style={{ paddingRight: 4 }} />Sozdat</Button>
//             <TableContainer component={Paper} style={{ marginTop: 30 }} >

//                 <Table >
//                     <TableHead>
//                         <TableRow >
//                             <TableCell className="game-p">N</TableCell>
//                             <TableCell className="game-p">Название игры</TableCell>
//                             <TableCell className="game-p">Магазин</TableCell>
//                             <TableCell align="center" className="game-p">Status</TableCell>
//                             <TableCell className="game-p">Призы</TableCell>
//                             <TableCell className="game-p">Действия</TableCell>
//                         </TableRow>
//                     </TableHead>

//                     <TableBody >
//                         {games.map((g: any, idx: number) => {
//                             const storeName = g?.store?.name ?? "—";
//                             const status = g?.status ?? "unknown";
//                             const prizes = Array.isArray(g?.prizes) ? g.prizes : [];
//                             const prizesNames = prizes.map((p: any) => p.name).filter(Boolean);

//                             return (
//                                 <TableRow key={g.id}>
//                                     <TableCell>{idx + 1}</TableCell>

//                                     <TableCell>
//                                         <Typography variant="subtitle2" className="game-p">{g.name ?? "—"}</Typography>

//                                     </TableCell>

//                                     <TableCell className="game-p">{storeName}</TableCell>

//                                     <TableCell align="center" className="game-p">
//                                         <Chip label={String(status)} color={statusColor(status) as any} />
//                                     </TableCell>

//                                     <TableCell>
//                                         {prizesNames.length === 0 ? (
//                                             <Typography color="text.secondary" className="game-p">призов нет</Typography>
//                                         ) : (
//                                             <Typography variant="body2" className="game-p">{prizesNames.join(", ")}</Typography>
//                                         )}
//                                     </TableCell>
//                                     <TableCell>
//                                         <button type="button" style={{ fontSize: 0, border: "none", outline: "none", color: "red" }}><DeleteOutlineIcon /></button>
//                                         <IconButton
//                                             aria-label="more"
//                                             id="long-button"
//                                             aria-controls={open ? 'long-menu' : undefined}
//                                             aria-expanded={open ? 'true' : undefined}
//                                             aria-haspopup="true"
//                                             onClick={handleClick}
//                                             style={{ border: "none", fontSize: 0, outline: "none" }}
//                                         >
//                                             <MoreVertIcon />
//                                         </IconButton>
//                                         <Menu
//                                             id="long-menu"
//                                             anchorEl={anchorEl}
//                                             open={open}
//                                             onClose={handleClose}
//                                             slotProps={{
//                                                 paper: {
//                                                     style: {
//                                                         maxHeight: ITEM_HEIGHT * 4.5,
//                                                         width: '20ch',
//                                                     },
//                                                 },
//                                                 list: {
//                                                     'aria-labelledby': 'long-button',
//                                                 },
//                                             }}
//                                             style={{ width: 155, marginLeft: 20 }}

//                                         >
//                                             <Button variant="contained" onClick={() => game && handleStart} disabled={loading} style={{ backgroundColor: "white", marginLeft: 20 }}>
//                                                 {loading ? <><CircularProgress size={16} />&nbsp;Start</> : "Start"}
//                                             </Button>
//                                             <hr />

//                                             <Button variant="contained" color="secondary" onClick={() => game && handleDraw} disabled={animating || loading} style={{ backgroundColor: 'white', marginLeft: 40 }}>
//                                                 {animating ? "Идёт розыгрыш..." : "Draw"}
//                                             </Button>
//                                             <hr />

//                                             <Button variant="outlined" onClick={() => game && handleNext} disabled={loading} style={{ backgroundColor: "white", border: "none", marginLeft: 40 }}>Next prize</Button>
//                                             <hr />
//                                             <Button variant="contained" onClick={() => game && handleActivate} disabled={loading || isActive} style={{ backgroundColor: "white" }}>
//                                                 {loading ? <CircularProgress size={16} /> : (isActive ? "Activated" : "Activate")}
//                                             </Button>
//                                             <hr />
//                                         </Menu>
//                                     </TableCell>
//                                 </TableRow>
//                             );
//                         })}
//                     </TableBody>
//                 </Table>
//             </TableContainer>
//             {/* <Stack direction="row" spacing={1} alignItems="center">


//                     <Box sx={{ textAlign: "right" }}>
//                         <Typography variant="body2">Участников</Typography>
//                         <Typography variant="h6">{participantsCount ?? participants.length ?? 0}</Typography>
//                     </Box>
//                 </Stack> */}
//             {/* </Stack> */}

//             <Box sx={{
//                 height: 140,
//                 border: "1px dashed rgba(0,0,0,0.12)",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 mb: 2
//             }}>
//                 {participants.length === 0 ? (
//                     <Typography>Участников нет</Typography>
//                 ) : (
//                     <Box textAlign="center">
//                         <Typography variant="h6">
//                             {currentDisplayed?.full_name ?? currentDisplayed?.phone_number ?? "—"}
//                         </Typography>
//                         <Typography variant="caption">{currentDisplayed?.phone_number ?? ""}</Typography>
//                     </Box>
//                 )}
//             </Box>

//             <Stack direction="row" spacing={1} mb={2}>
//                 <Button variant="contained" onClick={() => game && handleStart} disabled={loading}>
//                     {loading ? <><CircularProgress size={16} />&nbsp;Start</> : "Start"}
//                 </Button>

//                 <Button variant="contained" color="secondary" onClick={() => game && handleDraw} disabled={animating || loading}>
//                     {animating ? "Идёт розыгрыш..." : "Draw"}
//                 </Button>

//                 <Button variant="outlined" onClick={() => game && handleNext} disabled={loading}>Next prize</Button>
//                 <Button variant="contained" onClick={() => game && handleActivate} disabled={loading || isActive}>
//                     {loading ? <CircularProgress size={16} /> : (isActive ? "Activated" : "Activate")}
//                 </Button>
//             </Stack>

//             <Divider sx={{ my: 2 }} />
//             {gamemodal && (
//                 <div>
//                     <CreateGameForm />
//                 </div>
//             )}

//             <Typography variant="subtitle1" gutterBottom>Призы</Typography>
//             <List dense>
//                 {(game?.prizes ?? []).map((p: any) => (
//                     <ListItem key={p.id} alignItems="flex-start">
//                         <Avatar sx={{ mr: 2 }}>{String(p.name || "").slice(0, 1)}</Avatar>
//                         <ListItemText
//                             primary={`${p.name} ${p.quantity ? `(x${p.quantity})` : ""}`}
//                             secondary={p.type ? `Тип: ${p.type}` : null}
//                         />
//                     </ListItem>
//                 ))}

//                 {(game?.prizes ?? []).length === 0 && <Typography color="text.secondary" sx={{ ml: 1 }}>Призов нет</Typography>}
//             </List>

//             <Divider sx={{ my: 2 }} />

//             <Typography variant="subtitle2">Последние победители</Typography>
//             <Box mt={1}>
//                 {(winners ?? []).slice().reverse().map((w: any) => (
//                     <Box key={w.id} sx={{ py: 1, borderBottom: "1px solid #eee" }}>
//                         <Typography variant="body2" component="div">
//                             <strong>{w.participant?.full_name ?? w.participant?.phone_number}</strong>
//                         </Typography>
//                         <Typography variant="caption" color="text.secondary">{w.prize?.name ?? "приз"} — {new Date(w.created_at).toLocaleString()}</Typography>
//                     </Box>
//                 ))}

//                 {(!winners || winners.length === 0) && <Typography color="text.secondary">победителей пока нет</Typography>}
//             </Box>

//             {error && <Box mt={2}><Typography color="error">Ошибка: {String(error)}</Typography></Box>}
//         </Box>
//     );
// };

// export default GameDetail;
// // // src/Games/GameDetail.tsx
// // import React, { useEffect, useRef, useState } from "react";
// // import {
// //     Box, Typography, Chip, Button, CircularProgress, List, ListItem, ListItemText,
// //     Divider, Avatar, Stack, TableContainer, Paper, Table, TableHead, TableBody,
// //     TableRow, TableCell, IconButton, Menu, MenuItem, Dialog
// // } from "@mui/material";
// // import MoreVertIcon from "@mui/icons-material/MoreVert";
// // import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
// // import CreateGameForm from "../component/GameCard"; // поправьте путь, если нужно
// // import { useAppDispatch, useAppSelector } from "../hook";
// // import {
// //     activateReq, startReq, drawReq, nextReq, fetchParticipantsReq, setCurrentGame
// // } from "../Games/GameSlice";

// // type Props = { gameId?: number }; // gameId необязателен — пользователю выберем строкой

// // const statusColor = (status?: string) => {
// //     const s = (status ?? "").toLowerCase();
// //     if (s === "active") return "success";
// //     if (s === "locked" || s === "draft") return "default";
// //     if (s === "finished") return "secondary";
// //     return "primary";
// // };

// // const GameDetail: React.FC<Props> = () => {
// //     const dispatch = useAppDispatch();
// //     const games = useAppSelector((s: any) => s.games?.list ?? []);
// //     const current = useAppSelector((s: any) => s.games?.current ?? null);
// //     const participants = useAppSelector((s: any) => s.games?.participants ?? []);
// //     const participantsCount = useAppSelector((s: any) => s.games?.participantsCount ?? 0);
// //     const winners = useAppSelector((s: any) => s.games?.winners ?? []);
// //     const loading = useAppSelector((s: any) => s.games?.loading ?? false);
// //     const error = useAppSelector((s: any) => s.games?.error ?? null);

// //     // modal create
// //     const [gamemodal, setGamemodal] = useState(false);

// //     // menu per row
// //     const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
// //     const [openMenuId, setOpenMenuId] = useState<number | null>(null);

// //     // animation
// //     const [index, setIndex] = useState(0);
// //     const [animating, setAnimating] = useState(false);
// //     const intervalRef = useRef<number | null>(null);

// //     // если нет current — поставить первую игру (удобство UX)
// //     useEffect(() => {
// //         if (!current && games?.length > 0) {
// //             dispatch(setCurrentGame(games[0]));
// //             dispatch(fetchParticipantsReq({ gameId: games[0].id }));
// //         }
// //     }, [games, current, dispatch]);

// //     // handlers that accept gameId
// //     const handleActivate = (gameId: number) => {
// //         dispatch(activateReq({ gameId }));
// //     };
// //     const handleStart = (gameId: number) => {
// //         dispatch(startReq({ gameId }));
// //         // fetchParticipantsReq обычно вызывается в саге после start/activate
// //     };
// //     const handleDraw = (gameId: number) => {
// //         if (!participants || participants.length === 0) {
// //             alert("Нет участников для розыгрыша");
// //             return;
// //         }
// //         if (animating) return;
// //         startCycling();
// //         dispatch(drawReq({ gameId }));
// //     };
// //     const handleNext = (gameId: number) => {
// //         dispatch(nextReq({ gameId }));
// //         // можно обновить participants после next — саги это делают при необходимости
// //     };

// //     // select game by clicking row
// //     const handleSelectRow = (g: any) => {
// //         dispatch(setCurrentGame(g));
// //         dispatch(fetchParticipantsReq({ gameId: g.id }));
// //     };

// //     // menu open/close (per-row)
// //     const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, id: number) => {
// //         setAnchorEl(e.currentTarget);
// //         setOpenMenuId(id);
// //     };
// //     const handleMenuClose = () => {
// //         setAnchorEl(null);
// //         setOpenMenuId(null);
// //     };

// //     // animation helpers
// //     const startCycling = () => {
// //         if (!participants || participants.length === 0) return;
// //         setAnimating(true);
// //         if (intervalRef.current) window.clearInterval(intervalRef.current);
// //         let i = 0;
// //         intervalRef.current = window.setInterval(() => {
// //             i = (i + 1) % participants.length;
// //             setIndex(i);
// //         }, 80) as unknown as number;
// //     };
// //     const stopCyclingToWinner = (winnerParticipantId?: number) => {
// //         if (intervalRef.current) {
// //             window.clearInterval(intervalRef.current);
// //             intervalRef.current = null;
// //         }
// //         if (!participants || participants.length === 0) {
// //             setAnimating(false);
// //             return;
// //         }
// //         const finalIndex = winnerParticipantId ? participants.findIndex((p: any) => p.id === winnerParticipantId) : index;
// //         let steps = 18;
// //         let curr = index;
// //         const dec = () => {
// //             if (steps <= 0) {
// //                 setIndex(finalIndex >= 0 ? finalIndex : 0);
// //                 setAnimating(false);
// //                 return;
// //             }
// //             curr = (curr + 1) % participants.length;
// //             setIndex(curr);
// //             steps--;
// //             setTimeout(dec, 80 + (20 * (18 - steps)));
// //         };
// //         dec();
// //     };

// //     const winnersFromStore = useAppSelector((s: any) => s.games?.winners ?? []);
// //     useEffect(() => {
// //         if (!animating) return;
// //         const last = winnersFromStore[winnersFromStore.length - 1];
// //         if (last && last.participant) {
// //             stopCyclingToWinner(last.participant.id);
// //         }
// //         // eslint-disable-next-line react-hooks/exhaustive-deps
// //     }, [winnersFromStore]);

// //     // when create form closes: if games.current changed, close modal and show that game
// //     useEffect(() => {
// //         // если modal открыт и current (созданная игра) поменялась — закроем modal и выберем current
// //         if (gamemodal && current) {
// //             setGamemodal(false);
// //             // participants загрузятся из effect выше (если в саге после create есть fetch)
// //             dispatch(fetchParticipantsReq({ gameId: current.id }));
// //         }
// //     }, [current, gamemodal, dispatch]);

// //     // prepare UI values
// //     const game = current;
// //     const status = (game?.status ?? "").toLowerCase();
// //     const isActive = status === "active";

// //     return (
// //         <Box sx={{ p: 2 }}>
// //             <Typography variant="h5" color="gray" sx={{ textAlign: "start" }}>
// //                 <SportsEsportsIcon style={{ color: "black", paddingRight: 10, fontSize: 27 }} />
// //                 Игры
// //             </Typography>

// //             <Button
// //                 variant="contained"
// //                 onClick={() => setGamemodal(true)}
// //                 sx={{ position: "absolute", right: 32, top: 16, borderRadius: 2 }}
// //             >
// //                 <SportsEsportsIcon sx={{ mr: 1 }} /> Создать
// //             </Button>

// //             <TableContainer component={Paper} sx={{ mt: 6 }}>
// //                 <Table size="small">
// //                     <TableHead>
// //                         <TableRow>
// //                             <TableCell>N</TableCell>
// //                             <TableCell>Название игры</TableCell>
// //                             <TableCell>Магазин</TableCell>
// //                             <TableCell align="center">Status</TableCell>
// //                             <TableCell>Призы</TableCell>
// //                             <TableCell>Действия</TableCell>
// //                         </TableRow>
// //                     </TableHead>

// //                     <TableBody>
// //                         {games.map((g: any, idx: number) => {
// //                             const storeName = g?.store?.name ?? "—";
// //                             const statusStr = g?.status ?? "unknown";
// //                             const prizes = Array.isArray(g?.prizes) ? g.prizes : [];
// //                             const prizesNames = prizes.map((p: any) => p.name).filter(Boolean);

// //                             return (
// //                                 <TableRow
// //                                     key={g.id}
// //                                     hover
// //                                     onClick={() => handleSelectRow(g)}
// //                                     sx={{ cursor: "pointer", backgroundColor: game?.id === g.id ? "rgba(0,0,255,0.04)" : undefined }}
// //                                 >
// //                                     <TableCell>{idx + 1}</TableCell>

// //                                     <TableCell>
// //                                         <Typography variant="subtitle2">{g.name ?? "—"}</Typography>
// //                                         {g.description && <Typography variant="caption" color="text.secondary">{g.description}</Typography>}
// //                                     </TableCell>

// //                                     <TableCell>{storeName}</TableCell>

// //                                     <TableCell align="center">
// //                                         <Chip label={String(statusStr)} color={statusColor(statusStr) as any} />
// //                                     </TableCell>

// //                                     <TableCell>
// //                                         {prizesNames.length === 0 ? <Typography color="text.secondary">призов нет</Typography> : prizesNames.join(", ")}
// //                                     </TableCell>

// //                                     <TableCell onClick={(e) => e.stopPropagation()}>
// //                                         {/* inline buttons (small) and menu */}
// //                                         <Stack direction="row" spacing={1} alignItems="center">
// //                                             <Button size="small" onClick={() => handleStart(g.id)} disabled={loading}>Start</Button>
// //                                             <Button size="small" onClick={() => handleDraw(g.id)} disabled={animating || loading}>Draw</Button>
// //                                             <IconButton size="small" onClick={(e) => handleMenuOpen(e, g.id)}>
// //                                                 <MoreVertIcon />
// //                                             </IconButton>

// //                                             <Menu
// //                                                 anchorEl={anchorEl}
// //                                                 open={openMenuId === g.id}
// //                                                 onClose={handleMenuClose}
// //                                                 anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
// //                                                 transformOrigin={{ vertical: "top", horizontal: "right" }}
// //                                             >
// //                                                 <MenuItem onClick={() => { handleNext(g.id); handleMenuClose(); }}>Next prize</MenuItem>
// //                                                 <MenuItem onClick={() => { handleActivate(g.id); handleMenuClose(); }}>
// //                                                     {isActive && game?.id === g.id ? "Activated" : "Activate"}
// //                                                 </MenuItem>
// //                                             </Menu>
// //                                         </Stack>
// //                                     </TableCell>
// //                                 </TableRow>
// //                             );
// //                         })}
// //                     </TableBody>
// //                 </Table>
// //             </TableContainer>

// //             {/* participants animation preview for selected game */}
// //             <Box sx={{
// //                 height: 140, border: "1px dashed rgba(0,0,0,0.12)",
// //                 display: "flex", alignItems: "center", justifyContent: "center", mt: 2
// //             }}>
// //                 {participants.length === 0 ? (
// //                     <Typography>Участников нет</Typography>
// //                 ) : (
// //                     <Box textAlign="center">
// //                         <Typography variant="h6">{participants[index]?.full_name ?? participants[index]?.phone_number ?? "—"}</Typography>
// //                         <Typography variant="caption">{participants[index]?.phone_number ?? ""}</Typography>
// //                     </Box>
// //                 )}
// //             </Box>

// //             <Stack direction="row" spacing={1} mt={2}>
// //                 <Button variant="contained" onClick={() => game && handleStart(game.id)} disabled={loading}>
// //                     {loading ? <><CircularProgress size={16} />&nbsp;Start</> : "Start"}
// //                 </Button>

// //                 <Button variant="contained" color="secondary" onClick={() => game && handleDraw(game.id)} disabled={animating || loading}>
// //                     {animating ? "Идёт розыгрыш..." : "Draw"}
// //                 </Button>

// //                 <Button variant="outlined" onClick={() => game && handleNext(game.id)} disabled={loading}>Next prize</Button>

// //                 <Button variant="contained" onClick={() => game && handleActivate(game.id)} disabled={loading || isActive}>
// //                     {loading ? <CircularProgress size={16} /> : (isActive ? "Activated" : "Activate")}
// //                 </Button>
// //             </Stack>

// //             <Divider sx={{ my: 2 }} />

// //             {/* prizes of selected game */}
// //             <Typography variant="subtitle1">Призы</Typography>
// //             <List dense>
// //                 {(game?.prizes ?? []).map((p: any) => (
// //                     <ListItem key={p.id}>
// //                         <Avatar sx={{ mr: 2 }}>{String(p.name || "").slice(0, 1)}</Avatar>
// //                         <ListItemText primary={`${p.name} ${p.quantity ? `(x${p.quantity})` : ""}`} secondary={p.type ? `Тип: ${p.type}` : null} />
// //                     </ListItem>
// //                 ))}
// //                 {(game?.prizes ?? []).length === 0 && <Typography color="text.secondary">Призов нет</Typography>}
// //             </List>

// //             <Divider sx={{ my: 2 }} />

// //             <Typography variant="subtitle2">Последние победители</Typography>
// //             <Box mt={1}>
// //                 {(winners ?? []).slice().reverse().map((w: any) => (
// //                     <Box key={w.id} sx={{ py: 1, borderBottom: "1px solid #eee" }}>
// //                         <Typography variant="body2"><strong>{w.participant?.full_name ?? w.participant?.phone_number}</strong></Typography>
// //                         <Typography variant="caption" color="text.secondary">{w.prize?.name ?? "приз"} — {new Date(w.created_at).toLocaleString()}</Typography>
// //                     </Box>
// //                 ))}
// //                 {(!winners || winners.length === 0) && <Typography color="text.secondary">победителей пока нет</Typography>}
// //             </Box>

// //             {error && <Box mt={2}><Typography color="error">Ошибка: {String(error)}</Typography></Box>}

// //             {/* Create Game modal */}
// //             <Dialog open={gamemodal} onClose={() => setGamemodal(false)} fullWidth maxWidth="md">
// //                 <Box p={2}>
// //                     <CreateGameForm />
// //                     <Box mt={2} textAlign="right">
// //                         <Button onClick={() => setGamemodal(false)} color="inherit">Отмена</Button>
// //                     </Box>
// //                 </Box>
// //             </Dialog>
// //         </Box>
// //     );
// // };

// // export default GameDetail;
// // src/Games/GameList.tsx
// import React, { useEffect, useState, useRef } from "react";
// import {
//     TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody,
//     TablePagination, Typography, Chip, Button, IconButton, Menu, MenuItem, Dialog, Box,
//     TextField
// } from "@mui/material";
// import { CircularProgress } from "@mui/material";
// import MoreVertIcon from "@mui/icons-material/MoreVert";
// import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
// import { useAppDispatch, useAppSelector } from "../hook";
// import AddRoundedIcon from '@mui/icons-material/AddRounded';
// import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
// import {
//     fetchGamesReq, setCurrentGame, fetchParticipantsReq, activateReq, drawReq, startReq,
//     nextReq
// } from "../Games/GameSlice";
// import CreateGameForm from "./GameCard";
// import { setEmployeesPage } from "../Employee/EmployeeSlice";

// const statusColor = (status?: string) => {
//     const s = (status ?? "").toLowerCase();
//     if (s === "active") return "success";
//     if (s === "draft" || s === "locked") return "default";
//     if (s === "finished") return "secondary";
//     return "primary";
// };

// const ITEM_HEIGHT = 48;

// const GameList: React.FC = () => {
//     const dispatch = useAppDispatch();
//     const games = useAppSelector((s: any) => s.games?.list ?? []);
//     const current = useAppSelector((s: any) => s.games?.current ?? null);
//     const total = useAppSelector((s: any) => s.games?.total ?? 0);
//     const page = useAppSelector((s: any) => s.games?.page ?? 1);
//     const pageSize = useAppSelector((s: any) => s.games?.pageSize ?? 10);
//     const loading = useAppSelector((s: any) => s.games?.loading ?? false);
//     const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
//     const participants = useAppSelector((s: any) => s.games.participants ?? []);
//     const [gamemodal, setGamemodal] = useState(false);
//     const [query, setQuery] = useState("");
//     const debounceRef = useRef<number | null>(null);
//     const open = Boolean(anchorEl);
//     const [selectedGame, setSelectedGame] = useState<any | null>(null);
//     const status = (games?.status ?? "").toLowerCase();
//     const canActivate = status !== "active";
//     const canStart = status === "active"; // настроить под вашу бизнес-логику
//     const canDraw = participants.length > 0 && status === "active";
//     const canNext = true; // можно усложнить: проверять оставшиеся призы

//     useEffect(() => {
//         if (!current && games?.length > 0) {
//             dispatch(setCurrentGame(games[0]));
//             dispatch(fetchParticipantsReq({ gameId: games[0].id }));
//         }
//     }, [games, current, dispatch]);


//     useEffect(() => {
//         dispatch(fetchGamesReq({ page, page_size: pageSize }));
//     }, [dispatch]);

//     useEffect(() => {
//         const targetPage = 1;
//         if (debounceRef.current) {
//             window.clearTimeout(debounceRef.current);
//         }
//         debounceRef.current = window.setTimeout(() => {
//             dispatch(setEmployeesPage(targetPage));
//             dispatch(fetchGamesReq({ page: targetPage, page_size: pageSize, search: query.trim() || undefined }));
//         }, 400); // 400ms debounce

//         return () => {
//             if (debounceRef.current) {
//                 window.clearTimeout(debounceRef.current);
//                 debounceRef.current = null;
//             }
//         };
//     }, [query, dispatch, pageSize]);


//     const handleChangePage = (_: any, newPage: number) => {
//         const apiPage = newPage + 1;
//         dispatch(fetchGamesReq({ page: apiPage, page_size: pageSize }));
//     };

//     const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const newSize = Number(e.target.value);
//         dispatch(fetchGamesReq({ page: 1, page_size: newSize }));
//     };

//     const handleRowClick = (g: any) => {
//         dispatch(setCurrentGame(g));
//         dispatch(fetchParticipantsReq({ gameId: g.id }));
//     };

//     const handleClick = (event: React.MouseEvent<HTMLElement>) => {
//         event.stopPropagation();
//         // setSelectedGame();
//         setAnchorEl(event.currentTarget);
//     };


//     const handleClose = (e?: React.MouseEvent) => {
//         e?.stopPropagation()
//         setAnchorEl(null);
//         setSelectedGame(null);
//         // setOpenMenuId(null);
//     };

//     const onActivate = (e: React.MouseEvent) => {
//         e.stopPropagation();
//         if (selectedGame) dispatch(activateReq({ gameId: selectedGame.id }));
//         handleClose();
//         // optionally refresh participants/list in saga
//     };

//     const onStart = (e: React.MouseEvent) => {
//         e.stopPropagation();
//         if (selectedGame) dispatch(startReq({ gameId: selectedGame.id }));
//         // saga should fetch participants after start
//         handleClose();
//     };

//     const onDraw = (e: React.MouseEvent) => {
//         e.stopPropagation();
//         if (selectedGame) dispatch(drawReq({ gameId: selectedGame.id }));
//         handleClose();
//     };

//     const onNext = (e: React.MouseEvent) => {
//         e.stopPropagation();
//         if (selectedGame) dispatch(nextReq({ gameId: selectedGame.id }));
//         handleClose();
//     };

//     if (!games) return <Typography>Загрузка...</Typography>;

//     return (
//         <>
//             <Typography variant="h5" color="gray" sx={{ marginLeft: -140, paddingTop: 1 }}>
//                 <SportsEsportsIcon style={{ color: "black", paddingRight: 10, fontSize: 28 }} />
//                 Игры
//             </Typography>
//             <TextField
//                 size="small"
//                 placeholder="Поиск сотрудника"
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 // sx={{ minWidth: 260 }}
//                 style={{ marginLeft: "-860px", marginTop: 13 }}
//                 className="game-input"
//             />

//             <Button variant="contained" onClick={() => setGamemodal(true)} style={{
//                 position: "absolute", right: 32, bottom: 567, border: "none", outline: "none",
//                 borderRadius: 9
//             }}><AddRoundedIcon style={{ paddingRight: 4 }} />Sozdat</Button>
//             < TableContainer component={Paper} style={{ marginTop: 20 }}>
//                 <Table  >
//                     <TableHead >
//                         <TableRow >
//                             <TableCell className="game-p">N</TableCell>
//                             <TableCell className="game-p">Название игры</TableCell>
//                             <TableCell className="game-p">Название Магазин</TableCell>
//                             <TableCell align="center" className="game-p">Статус</TableCell>
//                             <TableCell className="game-p">Призы</TableCell>
//                             <TableCell className="game-p">Действия</TableCell>
//                         </TableRow>
//                     </TableHead>
//                     <TableBody>
//                         {games.map((g: any, idx: number) => (
//                             <TableRow key={g.id} hover onClick={() => handleRowClick(g)} style={{ cursor: "pointer" }}>
//                                 <TableCell className="game-p">{(page - 1) * pageSize + idx + 1}</TableCell>
//                                 <TableCell className="game-p">{g.name}</TableCell>
//                                 <TableCell className="game-p">{g.store?.name ?? "—"}</TableCell>
//                                 <TableCell align="center" className="game-p"><Chip label={g.status} color={statusColor(g.status) as any} /></TableCell>
//                                 <TableCell className="game-p">{(g.prizes || []).map((p: any) => p.name).join(", ")}</TableCell>
//                                 <TableCell>
//                                     <button type="button" style={{ fontSize: 0, border: "none", outline: "none", color: "red" }}><DeleteOutlineIcon /></button>
//                                     <IconButton
//                                         aria-label="more"
//                                         id="long-button"
//                                         aria-controls={open ? 'long-menu' : undefined}
//                                         aria-expanded={open ? 'true' : undefined}
//                                         aria-haspopup="true"
//                                         onClick={handleClick}
//                                         onMouseDown={e => e.stopPropagation()}
//                                         style={{ border: "none", fontSize: 0, outline: "none" }}
//                                     >
//                                         <MoreVertIcon />
//                                     </IconButton>
//                                     {/* <Menu
//                                         id="long-menu"
//                                         anchorEl={anchorEl}
//                                         open={open}
//                                         onClose={handleClose}
//                                         slotProps={{
//                                             paper: {
//                                                 style: {
//                                                     maxHeight: ITEM_HEIGHT * 4.5,
//                                                     width: '20ch',
//                                                 },
//                                             },
//                                             list: {
//                                                 'aria-labelledby': 'long-button',
//                                             },
//                                         }}
//                                         style={{ width: 155, marginLeft: 20 }}

//                                     > */}

//                                     <Menu anchorEl={anchorEl} open={open} onClick={handleClose}>
//                                         <MenuItem onClick={onActivate} disabled={!canActivate || loading}>
//                                             {loading ? <CircularProgress size={16} /> : "Activate"}
//                                         </MenuItem>
//                                         <MenuItem onClick={onStart} disabled={!canStart || loading}>
//                                             {loading ? <CircularProgress size={16} /> : "Start"}
//                                         </MenuItem>
//                                         <MenuItem onClick={onDraw} disabled={!canDraw || loading}>
//                                             Draw
//                                         </MenuItem>
//                                         <MenuItem onClick={onNext} disabled={!canNext || loading}>
//                                             Next prize
//                                         </MenuItem>
//                                     </Menu>
//                                     {/* <MenuItem variant="contained" style={{ backgroundColor: "white", marginLeft: 20 }}>
//                                             {loading ? <><CircularProgress size={16} />&nbsp;Start</> : "Start"}
//                                         </MenuItem>
//                                         <hr />

//                                         <Button variant="contained" color="secondary" style={{ backgroundColor: 'white', marginLeft: 40 }}>
//                                         </Button>
//                                         <hr />
//                                         <Button variant="outlined" style={{ backgroundColor: "white", border: "none", marginLeft: 40 }}>Next prize</Button>
//                                         <hr />
//                                         <Button variant="contained" style={{ backgroundColor: "white" }}> <CircularProgress size={16} />
//                                         </Button>
//                                         <hr /> */}

//                                 </TableCell>
//                             </TableRow>
//                         ))}
//                     </TableBody>
//                 </Table>
//             </TableContainer >
//             <Dialog open={gamemodal} onClose={() => setGamemodal(false)} fullWidth maxWidth="md">
//                 <Box p={2}>                    <CreateGameForm />
//                     <Box mt={2} textAlign="right">
//                         <Button onClick={() => setGamemodal(false)} color="inherit">Отмена</Button>
//                     </Box>
//                 </Box>
//             </Dialog>

//             <TablePagination
//                 component="div"
//                 count={total}
//                 page={Math.max(0, page - 1)} // TablePagination is zero-based
//                 onPageChange={handleChangePage}
//                 rowsPerPage={pageSize}
//                 onRowsPerPageChange={handleChangeRowsPerPage}
//                 rowsPerPageOptions={[5, 10, 20, 50]}
//             />
//         </>
//     );
// };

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

