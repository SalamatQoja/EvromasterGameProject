
import { call, put, takeLatest } from "redux-saga/effects";
import {
    createGameApi, activateGameApi, startGameApi, getParticipantsApi,
    drawWinnerApi, getWinnersApi, nextPrizeApi, lockGameApi, getGamesApi, updateGameApi, deleteGameApi
} from "../Api/Service";
import {
    createGameReq, createGameSuccess, createGameFail,
    fetchParticipantsReq, fetchParticipantsSuccess, fetchParticipantsFail,
    drawReq, drawSuccess, drawFail,
    startReq, startSuccess, startFail,
    activateReq, activateSuccess, activateFail,
    lockReq, lockSuccess, lockFail,
    nextReq, nextSuccess, nextFail,
    fetchGamesReq, setWinners, fetchGamesSuccess, fetchGamesFail,
    setCurrentGame, updateGameReq, updateGameSuccess, updateGameFail, deleteGameReq, deleteGameSuccess, deleteGameFail
} from "../Games/GameSlice";
import { notify } from "../Notification/NotificationSlice"; // use notify for toasts
import type { PayloadAction } from "@reduxjs/toolkit";
import type { SagaIterator } from "redux-saga";
import type { Game } from "./createGames";

function safeNumber(v: any) {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function* handleCreate(action: PayloadAction<any>): SagaIterator {
    try {
        const game: Game = yield call(createGameApi, action.payload);
        yield put(createGameSuccess(game));
        yield put(setCurrentGame(game));

        console.log("creagamesaga", game);
        yield put(notify({ message: `Игра "${game.name}" создана`, variant: "success", options: { autoHideDuration: 4000 } }));
        // optional: refresh list
        // yield put(fetchGamesReq());
        yield put(fetchGamesReq({ page: 1, page_size: 10 }));

        // загружать участников только если игра в active (или если eligible_clients_count > 0)
        if ((game.status ?? "").toLowerCase() === "active" || (game.eligible_clients_count ?? 0) > 0) {
            yield put(fetchParticipantsReq({ gameId: game.id }));
        }
        // yield put(fetchParticipantsReq({ gameId: game.id }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Create game failed";
        yield put(createGameFail(body));
        yield put(notify({ message: `Ошибка создания игры: ${String(body)}`, variant: "error" }));
    }
}


function* handleFetchGames(action: PayloadAction<{ page?: number; page_size?: number } | undefined>): SagaIterator {
    try {
        const page = action.payload?.page ?? 1;
        const page_size = action.payload?.page_size ?? 10;
        const body = yield call(getGamesApi, page, page_size); // body = { count, results, ... }s
        const results = body?.results ?? [];
        const count = body?.count ?? 0;
        yield put(fetchGamesSuccess({ results, count, page, pageSize: page_size }));
    } catch (err: any) {
        const msg = err?.body ?? err?.message ?? "Fetch games failed";
        yield put(fetchGamesFail(typeof msg === "string" ? msg : JSON.stringify(msg)));
    }
}

function* handleActivate(action: PayloadAction<{ gameId: number }>): SagaIterator {
    const id = safeNumber(action.payload?.gameId);
    if (!id) return;
    try {
        const data = yield call(activateGameApi, id); // data — возможно updated game
        // если backend вернул объект game, установим его
        if (data && data.id) {
            yield put(activateSuccess({ game: data }));
            yield put(setCurrentGame(data));
        } else {
            yield put(activateSuccess());
        }
        yield put(notify({ message: "Игра активирована", variant: "success", options: { autoHideDuration: 5000 } }));
        // после активации загрузим участников
        yield put(fetchParticipantsReq({ gameId: id }));
        yield put(fetchGamesReq({ page: 1, page_size: 10 }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Activate failed";
        yield put(activateFail(body));
        yield put(notify({ message: `Ошибка активации: ${String(body)}`, variant: "error" }));
    }
}


// function* handleActivate(action: PayloadAction<{ gameId: number }>): SagaIterator {
//     const id = Number(action.payload?.gameId);
//     if (!id) return;
//         console.warn("[gamesSaga] activate called with invalid id:", action.payload);
//         // yield put(activateFail("Invalid game id for activate"));
//         // yield put(notify({ message: "Игра активирована", variant: "success" }));
//         // return;
//     // }
//     try {
//         console.debug("[gamesSaga] activating game", id);
//         const data = yield call(activateGameApi, id); // data может быть null
//         console.debug("[gamesSaga] activate response data:", data);


//         yield put(activateSuccess({game: data}));
//         yield put(notify({ message: "Игра активирована", variant: "success" }));

//         // yield put(fetchGamesReq());
//         // yield put(notify({ message: "Игра активирована", variant: "success" }));
//         // refresh participants/list if needed
//         yield put(fetchGamesReq());
//         yield put(fetchParticipantsReq({ gameId: id }));
//     } catch (err: any) {
//         const body = err?.body ?? err?.message ?? "Activate failed";
//         yield put(activateFail(body));
//         yield put(notify({ message: `Ошибка активации: ${String(body)}`, variant: "error" }));
//     }
// }

function* handleLock(action: PayloadAction<{ gameId: number }>): SagaIterator {
    const id = Number(action.payload?.gameId);
    if (!id || id <= 0) {
        console.warn("[gamesSaga] activate called with invalid id:", action.payload);
        yield put(activateFail("Invalid game id for activate"));
        return;
    }
    try {
        yield call(lockGameApi, id);
        yield put(lockSuccess());
        yield put(notify({ message: "Игра заблокирована", variant: "info" }));
        yield put(fetchGamesReq());
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Lock failed";
        yield put(lockFail(body));
        yield put(notify({ message: `Ошибка lock: ${String(body)}`, variant: "error" }));
    }
}

function* handleDeleteGame(action: PayloadAction<number>) {
    const id: number = Number(action.payload);
    if (!id) {
        yield put(deleteGameFail("Invalid id"));
        return;
    }
    try {
        // const id = action.payload;
        yield call(deleteGameApi, id);
        yield put(deleteGameSuccess(id));
        yield put(notify({ message: `Игра #${id} удалена`, variant: "success", options:{autoHideDuration: 5000} }));
        yield put(fetchGamesReq({ page: 1, page_size: 10 }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Delete failed";
        yield put(deleteGameFail(body));
        yield put(notify({ message: `Ошибка удаления: ${String(body)}`, variant: "error" }));
    }
}

function* handleFetchParticipants(action: PayloadAction<{ gameId: number; }>): SagaIterator {
    const id = Number(action.payload?.gameId);
    if (!id) {
        console.warn("[gamesSaga] activate called with invalid id:", action.payload);
        yield put(activateFail("Invalid game id for activate"));
        return;
    }
    try {
        const wrapper = yield call(getParticipantsApi, id);
        const participants = wrapper.participants ?? [];
        const count = wrapper.participants_count ?? (participants.length || 0);
        const status = wrapper.game_status ?? null;
        yield put(fetchParticipantsSuccess({ participants, status, count }));
        console.log("participants", wrapper);
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Get participants failed";
        yield put(fetchParticipantsFail(body));
        yield put(notify({ message: `Ошибка получения участников: ${String(body)}`, variant: "error" }));
    }
}

// gamesSaga.ts (добавить импорт updateGameApi и экшенов)
function* handleUpdateGame(action: PayloadAction<{ gameId: number; payload: Partial<Game>; method?: "PUT" | "PATCH" }>): SagaIterator {
    const id = Number(action.payload?.gameId);
    if (!id) {
        yield put(updateGameFail("Invalid game id"));
        return;
    }
    try {
        const method = action.payload.method ?? "PATCH";
        const updated: Game = yield call(updateGameApi, id, action.payload.payload, method);
        yield put(updateGameSuccess({ game: updated }));
        yield put(notify({ message: `Игра "${updated.name}" обновлена`, variant: "success", options:{autoHideDuration: 500} }));
        // Обновляем список (опционально — можно только обновить current/list локально)
        yield put(fetchGamesReq({ page: 1, page_size: 10 }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Update failed";
        yield put(updateGameFail(body));
        yield put(notify({ message: `Ошибка обновления игры: ${String(body)}`, variant: "error" }));
    }
}


function* handleStart(action: PayloadAction<{ gameId: number; }>): SagaIterator {
    try {
        yield call(startGameApi, action.payload.gameId);
        yield put(startSuccess());
        const wrapper = yield call(getParticipantsApi, action.payload.gameId);
        const participants = wrapper.participants ?? [];
        const count = wrapper.participants_count ?? (participants.length || 0);
        const status = wrapper.game_status ?? null;
        yield put(fetchParticipantsSuccess({ participants, count, status }));
        console.log("startsaga", wrapper);
        // yield put(notify({ message: "Игра запущена, участники загружены", variant: "success" }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Start failed";
        yield put(startFail(body));
        yield put(notify({ message: `Ошибка старта: ${String(body)}`, variant: "error" }));
    }
}

function* handleDraw(action: PayloadAction<{ gameId: number }>): SagaIterator {
    try {
        const winner = yield call(drawWinnerApi, action.payload.gameId);
        yield put(drawSuccess(winner));
        console.log("drawsaga", winner);
        try {
            const winnersWrapper = yield call(getWinnersApi, action.payload.gameId);
            const winnersList = winnersWrapper.winners ?? [];
            yield put(setWinners(winnersList));
        } catch (e) {
            // если получение winners не удалось — не фатально
            // console.warn(e);
        }
        yield put(notify({ message: `Победитель: ${winner.participant.full_name ?? winner.participant.phone_number}`, variant: "success" }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Draw failed";
        yield put(drawFail(body));
        yield put(notify({ message: `Ошибка розыгрыша: ${String(body)}`, variant: "error" }));
    }
}

function* handleNext(action: PayloadAction<{ gameId: number }>): SagaIterator {
    try {
        yield call(nextPrizeApi, action.payload.gameId);
        yield put(nextSuccess());
        // yield put(notify({ message: "Переход к следующему призу", variant: "info" }));
        // refresh participants/winners/list if needed
        yield put(fetchParticipantsReq({ gameId: action.payload.gameId }));
    } catch (err: any) {
        const body = err?.body ?? err?.message ?? "Next failed";
        yield put(nextFail(body));
        yield put(notify({ message: `Ошибка next: ${String(body)}`, variant: "error" }));
    }
}

export default function* gamesWatcher() {
    yield takeLatest(createGameReq.type, handleCreate);
    yield takeLatest(fetchGamesReq.type, handleFetchGames);
    yield takeLatest(activateReq.type, handleActivate);
    yield takeLatest(lockReq.type, handleLock);
    yield takeLatest(deleteGameReq.type, handleDeleteGame);
    yield takeLatest(updateGameReq.type, handleUpdateGame);
    yield takeLatest(startReq.type, handleStart);
    yield takeLatest(fetchParticipantsReq.type, handleFetchParticipants);
    yield takeLatest(drawReq.type, handleDraw);
    yield takeLatest(nextReq.type, handleNext);
}
