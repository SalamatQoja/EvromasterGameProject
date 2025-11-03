// import React, { useEffect, useState } from "react";
// import { useAppDispatch, useAppSelector } from "../hook";
// import { useLocation, useNavigate } from "react-router-dom";
// import { drawReq, nextReq } from "../Games/GameSlice";
// import { Box, Button, Container, Typography } from "@mui/material";
// import bgVideo from "../assets/istockphoto-1485856072-640_adpp_is.mp4"
// import startbgVideo from "../assets/Success-animation.mp4";
// import intobgVideo from "../assets/istockphoto-1127760047-640_adpp_is.mp4";
// import winnerbgVideo from "../assets/spin wheel.mp4";
// import loadingbgVideo from "../assets/Cred tick animation (1).mp4";
// import PrizegbgVideo from "../assets/Premium button animation.mp4";
// import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// const StartPage: React.FC = () => {
//     const dispatch = useAppDispatch();
//     const navigate = useNavigate();
//     const location = useLocation();
//     const games = useAppSelector((s: any) => s.games?.list ?? [])
//     const searchParams = new URLSearchParams(location.search);
//     const gameId = Number(searchParams.get("gameId"));
//     const loading = useAppSelector((s: any) => s.games?.loading ?? false);
//     const participants = useAppSelector((s: any) => s.games.participants ?? []);
//     const winners = useAppSelector((s: any) => s.games.winners ?? []);
//     const [animating, setAnimating] = useState(false);
//     const [currentLabel, setCurrentLabel] = useState("Ожидание старта...");
//     const [intervalId, setIntervalId] = useState<number | null>(null);
//     const [gamestart, setGameStart] = useState(false);
//     const [Winnerprize, setWinnerPrize] = useState(false);

//     // start animation cycle
//     const startAnimation = () => {
//         if (participants.length === 0) return alert("Нет участников!");
//         setAnimating(true);
//         let idx = 0;
//         const id = window.setInterval(() => {
//             const p = participants[idx % participants.length];
//             setCurrentLabel(p?.full_name ?? p?.phone_number ?? "—");
//             idx++;
//         }, 80);
//         setIntervalId(id);

//         // через 5 секунд автоостановка
//         setTimeout(() => {
//             stopAnimation();
//         }, 6000);
//     };

//     const stopAnimation = () => {
//         if (intervalId) {
//             clearInterval(intervalId);
//             setIntervalId(null);
//         }
//         setAnimating(false);
//     };

//     const handleDraw = () => {
//         if (!gameId) return;
//         startAnimation();
//         // параллельно запускаем drawReq в saga → получим победителя
//         dispatch(drawReq({ gameId }));
//     };

//     const handleNextPrize = () => {
//         if (!gameId) return;
//         dispatch(nextReq({ gameId }));
//         // перезапустить анимацию
//         startAnimation();
//     };

//     // когда приходит победитель — отобразим его
//     useEffect(() => {
//         if (!animating && winners.length > 0) {
//             const last = winners[winners.length - 1];
//             const label = last.participant?.full_name ?? last.participant?.phone_number ?? "Победитель!";
//             setCurrentLabel(`🎉 Победитель: ${label}`);
//             setTimeout(() => navigate("/adminpanel"), 3000); // через 4с возвращаемся назад
//         }
//     }, [winners]);

//     const handleWinnergame = () => {
//         setGameStart(true);
//     }

//     const handleWinnerPrizegame = () => {
//         setWinnerPrize(true);
//     }

//     return (
//         <Box
//             sx={{
//                 // position: "relative",
//                 width: "100%",
//                 height: "100vh",
//                 overflow: "hidden",
//                 background: "#000",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 borderRadius: 30
//             }}
//         >
//             <video
//                 autoPlay
//                 muted
//                 loop
//                 playsInline
//                 style={{
//                     width: "100%",
//                     height: "100%",
//                     objectFit: "cover",
//                     position: "absolute",
//                     top: 0,
//                     left: 0,
//                     zIndex: 0
//                 }}
//             >
//                 <source src={bgVideo} type="video/mp4" />
//             </video>

//             <Box
//                 sx={{
//                     position: "absolute",
//                     zIndex: 10,
//                     bottom: 150,
//                     textAlign: "center",
//                     color: "white",
//                     width: 380,
//                     height: 420,
//                     borderRadius: 5,
//                     border: 3,
//                 }}
//             >
//                 <video
//                     autoPlay
//                     muted
//                     loop
//                     playsInline
//                     style={{
//                         width: "100%",
//                         height: "100%",
//                         objectFit: "cover",
//                         position: "absolute",
//                         top: 0,
//                         left: 0,
//                         zIndex: 0,

//                         borderRadius: 18,
//                         marginBottom: 20
//                     }}

//                 >
//                     <source src={intobgVideo} type="video/mp4" style={{ borderRadius: 30 }} />
//                 </video>
//                 {/* <Typography variant="h4" sx={{ mb: 2 }}>
//                     {currentLabel}
//                 </Typography> */}
//                 <Container >
//                     <video
//                         autoPlay
//                         muted
//                         loop
//                         playsInline
//                         style={{
//                             width: "54%",
//                             height: "56%",
//                             objectFit: "contain",
//                             position: "absolute",
//                             top: 0,
//                             left: 87,
//                             zIndex: 0,

//                             borderRadius: 25,
//                             marginTop: 65
//                         }}

//                     >
//                         <source src={startbgVideo} type="video/mp4" style={{ borderRadius: 30 }} />
//                     </video>
//                     <Container style={{ position: "absolute", left: 0, right: 0, bottom: 57 }}>
//                         <Button variant="contained" color="success" onClick={handleWinnergame} disabled={animating}
//                             style={{ width: 200, fontSize: 18 }}>
//                             <EmojiEventsIcon style={{ marginRight: 6, fontSize: 28 }} />
//                             Розыгрыш
//                         </Button>
//                     </Container>
//                     {gamestart && (
//                         <Container >
//                             <video
//                                 autoPlay
//                                 muted
//                                 loop
//                                 playsInline
//                                 style={{
//                                     width: "54%",
//                                     height: "56%",
//                                     objectFit: "contain",
//                                     position: "absolute",
//                                     top: 65,
//                                     right: 0,
//                                     left: 87,

//                                     zIndex: 0,
//                                     borderRadius: 20,

//                                 }}

//                             >
//                                 <source src={winnerbgVideo} type="video/mp4" style={{ borderRadius: 30 }} />
//                             </video>
//                             <button onClick={handleWinnerPrizegame} style={{ marginTop: -20, backgroundColor: "red" }} >erg</button>
//                             <Container>
//                                 <video
//                                     autoPlay
//                                     muted
//                                     loop
//                                     playsInline
//                                     style={{
//                                         width: "53.2%",
//                                         height: "12%",
//                                         objectFit: "cover",
//                                         position: "absolute",
//                                         top: 318,
//                                         right: 0,
//                                         left: 88,

//                                         zIndex: 0,
//                                         borderRadius: 13,

//                                     }}

//                                 >
//                                     <source src={loadingbgVideo} type="video/mp4" style={{ borderRadius: 30 }} />
//                                 </video>

//                             </Container>
//                             <button onClick={handleWinnerPrizegame} style={{ marginTop: 20 }}>erg</button>
//                             {Winnerprize && (
//                                 <Container>
//                                     <video
//                                         autoPlay
//                                         muted
//                                         loop
//                                         playsInline
//                                         style={{
//                                             width: "100%",
//                                             height: "100%",
//                                             objectFit: "cover",
//                                             position: "absolute",
//                                             top: 0,
//                                             right: 0,
//                                             left: 0,

//                                             zIndex: 0,
//                                             borderRadius: 13,

//                                         }}

//                                     >
//                                         <source src={PrizegbgVideo} type="video/mp4" style={{ borderRadius: 30 }} />
//                                     </video>

//                                     <Box sx={{
//                                         display: "flex", justifyContent: "center", gap: 2, position: "absolute", left: 0,
//                                         right: 0, top: 440
//                                     }}>

//                                         <Button variant="contained" color="secondary" onClick={handleNextPrize} disabled={loading}>
//                                             Next Prize
//                                         </Button>
//                                         <Button variant="outlined" sx={{ color: "#fff", borderColor: "#fff" }} onClick={() => navigate("/adminpanel")}>
//                                             Назад
//                                         </Button>
//                                     </Box>
//                                 </Container>
//                             )}
//                         </Container>
//                     )}
//                 </Container>
//             </Box>
//         </Box>
//     );
// };

import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useAppDispatch, useAppSelector } from "../hook";
import { drawReq, nextReq } from "../Games/GameSlice";
import { useLocation, useNavigate } from "react-router-dom";
import bgVideo from "../assets/istockphoto-1485856072-640_adpp_is.mp4";       // ваши видео-пути
import intobgVideo from "../assets/istockphoto-1127760047-640_adpp_is.mp4";
import startbgVideo from "../assets/Success-animation.mp4";
import winnerbgVideo from "../assets/spin wheel.mp4";
import "../Css/game.css";

const StartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const gameId = Number(params.get("gameId"));

  const participants = useAppSelector((s: any) => s.games?.participants ?? []);
  const winners = useAppSelector((s: any) => s.games?.winners ?? []);
  const loading = useAppSelector((s: any) => s.games?.processing ?? false);

  // UI state
  const [animating, setAnimating] = useState(false);        // бег имён
  const [currentLabel, setCurrentLabel] = useState("Ожидание старта...");
  const [gameStartPhase, setGameStartPhase] = useState(false);  // показываем победителя/финальную фазу
  const [winnerPrizePhase, setWinnerPrizePhase] = useState(false); // next prize UI

  // refs для таймеров/интервалов — чтобы корректно очищать
  const intervalRef = useRef<number | null>(null);
  const autoStopTimeoutRef = useRef<number | null>(null);
  const fallbackTimeoutRef = useRef<number | null>(null);

  // start animation: бег имён
  const startAnimation = (speed = 80) => {
    if (!participants || participants.length === 0) {
      setCurrentLabel("Нет участников");
      return;
    }
    setAnimating(true);
    let idx = 0;
    // очистим старые если есть
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    intervalRef.current = window.setInterval(() => {
      const p = participants[idx % participants.length];
      setCurrentLabel(p?.full_name ?? p?.phone_number ?? "—");
      idx++;
    }, speed);
  };

  const stopAnimation = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setAnimating(false);
  };

  // основной обработчик — пользователь нажал Розыгрыш
  const handleDraw = () => {
    if (!gameId) {
      alert("Не указан gameId");
      return;
    }

    startAnimation(60);

    // 2) диспатчим drawReq — сервер должен вернуть победителя, saga поместит его в winners
    dispatch(drawReq({ gameId }));

    // 3) ставим safety fallback: если через 8s сервер не ответил — остановим анимацию и покажем сообщение
    if (fallbackTimeoutRef.current) {
      clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }
    fallbackTimeoutRef.current = window.setTimeout(() => {
      // если winners всё ещё пуст — остановим анимацию и скажем что сервер не ответил
      if ((winners ?? []).length === 0) {
        stopAnimation();
        setCurrentLabel("Нет ответа от сервера — попробуйте ещё раз");
      }
    }, 8000);
  };

  // Обработчик next prize
  const handleNextPrize = () => {
    if (!gameId) return;
    // перезапустить анимацию и диспатч next
    startAnimation(80);
    dispatch(nextReq({ gameId }));
    // также ставим fallback очистку
    if (fallbackTimeoutRef.current) clearTimeout(fallbackTimeoutRef.current);
    fallbackTimeoutRef.current = window.setTimeout(() => {
      stopAnimation();
    }, 8000);
  };

  // Когда приходит новый победитель в winners (redux) — переходим в фазу показа победителя
  useEffect(() => {
    if (!winners || winners.length === 0) return;

    // берем самого свежего победителя (последний)
    const lastWinner = winners[winners.length - 1];
    if (!lastWinner) return;

    // очистим fallback
    if (fallbackTimeoutRef.current) {
      clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }

    // остановим бег имён
    stopAnimation();

    // отобразим победителя крупно
    const label = lastWinner.participant?.full_name ?? lastWinner.participant?.phone_number ?? "Победитель";
    setCurrentLabel(`🎉 Победитель: ${label}`);

    // запускаем фазу gameStartPhase (показываем отдельный видео/эффекты)
    setGameStartPhase(true);

    // через N секунд показываем призовую фазу (Winnerprize) или возвращаемся назад
    // 1) показать победителя 4s, затем показать кнопку NextPrize area или вернуться на панель
    const prizeTimeout = window.setTimeout(() => {
      setWinnerPrizePhase(true);
      // auto-return после ещё 4s (опционально)
      // setTimeout(() => navigate("/adminpanel"), 4000);
    }, 3500);

    // cleanup для этого useEffect — если winners меняется
    return () => {
      clearTimeout(prizeTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winners]);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (autoStopTimeoutRef.current) {
        clearTimeout(autoStopTimeoutRef.current);
        autoStopTimeoutRef.current = null;
      }
      if (fallbackTimeoutRef.current) {
        clearTimeout(fallbackTimeoutRef.current);
        fallbackTimeoutRef.current = null;
      }
    };
  }, []);

  const handleStartCommon = () => {
    handleDraw();
    setTimeout(() => {
      handleNextPrize();
    }, 6000);
  }

 
  const hasParticipants = (participants ?? []).length > 0;

  return (
    <Box sx={{
      width: "100%",
      height: "100vh",
      overflow: "hidden",
      background: "#000",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      {/* Фон видео */}
      <video autoPlay muted loop style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 0
      }}>
        <source src={bgVideo} type="video/mp4" />
      </video>
    
      <video autoPlay muted loop style={{
        width: "26%",
        height: "60%",
        objectFit: "cover",
        position: "absolute",
        top: 40,
        left: 0,
        right: 0,
        bottom: 0,
        margin: "auto",
        zIndex: 0,
        borderRadius: 20
      }}>
        <source src={intobgVideo} type="video/mp4" />
      </video>
      <video autoPlay muted loop style={{
        width: "18%",
        height: "40%",
        objectFit: "cover",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        margin: "auto",
        zIndex: 0,
        borderRadius: 20
      }}>
        <source src={startbgVideo} type="video/mp4" />
      </video>

      <Box sx={{
        position: "relative",
        zIndex: 10,
        width: 435,
        height: 480,
        borderRadius: 3,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <Box sx={{ mb: 2, textAlign: "center", position: "absolute", top: -75 }}>
          <Typography variant="h3" sx={{ fontWeight: 1000}} className="game-title">{currentLabel}</Typography>
          <Typography variant="body1" mt={1} color="yellowgreen"fontSize={20} fontWeight={600}>{animating ? "Крутится..." : (gameStartPhase ? "ПОБЕДИТЕЛЬ" : "Готово")}</Typography>
        </Box>

        <Box sx={{width: 330, gap: 1, position: "absolute", bottom: 25, left: 0, right: 0, 
          margin: "auto" 
         }}>
          <Button
            variant="contained"
            color="success"
            startIcon={<EmojiEventsIcon />}
            onClick={handleStartCommon}
            disabled={!hasParticipants || animating || loading}
            sx={{ minWidth: 140 }}
          >
            Розыгрыш
          </Button>

          <Button variant="outlined" onClick={() => navigate("/superadmin")} sx={{ml: 1}}>
                  Назад
          </Button>

          {/* <Button
            variant="contained"
            color="secondary"
            onClick={handleNextPrize}
            disabled={loading}
            sx={{ minWidth: 120 }}
          >
            Next Prize
          </Button> */}
        </Box>

        {/* Фазы показываем дополнительные видео/контент */}
        {gameStartPhase && (
          <Box sx={{ mt: 3, width: "100%", height: 310, position: "relative", top: -13, borderRadius: 20 }}>
            <video autoPlay muted loop playsInline style={{ width: "66%", height: "100%",
               objectFit: "cover", borderRadius: 20 }}>
              <source src={winnerbgVideo} type="video/mp4" />
            </video>

            {winnerPrizePhase && (
              <Box sx={{ position: "absolute", bottom: -140, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 2 }}>
                <Button variant="contained" color="secondary" onClick={() => {
                  // при нажатии Next Prize можно диспатчить nextReq (если хотите)
                  if (gameId) dispatch(nextReq({ gameId }));
                  // перезапускаем анимацию/сбрасываем фазы при необходимости
                  setGameStartPhase(false);
                  setWinnerPrizePhase(false);
                  setCurrentLabel("Ожидание следующего розыгрыша");
                }}>
                  Next Prize
                </Button>
                <Button variant="outlined" onClick={() => navigate("/adminpanel")}>
                  Назад
                </Button>
                {/* <Button variant="outlined" onClick={() => {
                  setGameStartPhase(false);
                  setWinnerPrizePhase(false);
                  navigate("/adminpanel");
                }}>
                  Завершить */}
                {/* </Button> */}
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default StartPage;



