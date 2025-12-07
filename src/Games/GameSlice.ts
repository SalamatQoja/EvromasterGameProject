import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Game, Participant, Winner } from "../Games/createGames";

interface GamesState {
    list: Game[];
    current: Game | null;
    participants: Participant[];
    participantsCount: number;
    participantsStatus: string | null;
    winners: Winner[];
    loadingList: boolean;
    loadingParticipants: boolean;
    creatingGame: boolean;
    processing: boolean; //
    error?: any | null;
    page?: number;
    pageSize: number;
    total: number;
}

const initialState: GamesState = {
    list: [],
    current: null,
    participants: [],
    participantsCount: 0,
    participantsStatus: null,
    winners: [],
    loadingList: false,
    loadingParticipants: false,
    creatingGame: false,
    processing: false,
    error: null,
    page: 1,
    pageSize: 10,
    total: 0,
};

const gamesSlice = createSlice({
    name: "games",
    initialState,
    reducers: {
        // list
        fetchGamesReq(state, _action: PayloadAction<{ page?: number; page_size?: number; search?: string } | undefined>) {
            state.loadingList = true;
            state.error = null;
        },
        fetchGamesSuccess(state, action: PayloadAction<{ results: Game[]; count: number; page?: number; pageSize?: number }>) {
            state.loadingList = false;
            state.list = action.payload.results;
            state.total = action.payload.count ?? state.total;
            if (typeof action.payload.page === "number") state.page = action.payload.page;
            if (typeof action.payload.pageSize === "number") state.pageSize = action.payload.pageSize;
        },
        fetchGamesFail(state, action: PayloadAction<any>) {
            state.loadingList = false;
            state.error = action.payload;
        },

        // create
        createGameReq(state, _action: PayloadAction<any>) {
            state.creatingGame = true;
            state.error = null;
        },
        createGameSuccess(state, action: PayloadAction<Game>) {
            state.creatingGame = false;
            state.list = [action.payload, ...state.list];
            state.current = action.payload;
            state.total = state.total + 1;
        },
        createGameFail(state, action: PayloadAction<any>) {
            state.creatingGame = false;
            state.error = action.payload;
        },

        deleteGameReq(state, _action: PayloadAction<number>) {
            state.processing = true;
            state.error = null;
        },
        deleteGameSuccess(state, action: PayloadAction<number>) {
            state.processing = false;
            const id = action.payload;
            state.list = state.list.filter(g => g.id !== id);
            state.total = Math.max(0, (state.total || 0) - 1);
            // if (state.current?.id === id) state.current = null;
        },
        deleteGameFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },

        // current
        setCurrentGame(state, action: PayloadAction<Game | null>) {
            state.current = action.payload;
        },
        setWinners(state, action: PayloadAction<Winner[]>) {
            state.winners = action.payload;
        },
        // participants
        fetchParticipantsReq(state, _action: PayloadAction<{ gameId: number } | undefined>) {
            state.loadingParticipants = true;
            state.error = null;
        },
        fetchParticipantsSuccess(state, action: PayloadAction<{ participants: Participant[]; count: number; status: string }>) {
            state.loadingParticipants = false;
            state.participants = action.payload.participants;
            state.participantsCount = action.payload.count;
            state.participantsStatus = action.payload.status;
        },
        fetchParticipantsFail(state, action: PayloadAction<any>) {
            state.loadingParticipants = false;
            state.error = action.payload;
        },

        // fetchWinnersStart(state, _action: PayloadAction<number>) {
        //     state.loading = true;
        // },
        // fetchWinnersSuccess(state, action: PayloadAction<Winner[]>) {
        //     state.winners = action.payload;
        //     state.loading = false;
        // },
        // fetchWinnersFailure(state, action: PayloadAction<string>) {
        //     state.error = action.payload;
        //     state.loading = false;
        // },


        // draw
        drawReq(state, _action: PayloadAction<{ gameId: number }>) {
            state.processing = true;
            state.error = null;
        },
        drawSuccess(state, action: PayloadAction<Winner>) {
            state.processing = false;
            state.winners.push(action.payload);
        },
        drawFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },

        // other actions
        startReq(state, _action: PayloadAction<{ gameId: number }>) {
            state.processing = true;
            state.error = null;
        },
        // startSuccess(state, action: PayloadAction<{ participants?: Participant[]; count?: number; status?: string; game?: Game } | undefined>) {
        startSuccess(state, _action: PayloadAction<{ participants?: Participant[]; count?: number; status?: string; game?: Game } | undefined>) {
            state.processing = false;
            // if (action.payload?.participants) {
            //     state.participants = action.payload.participants;
            //     state.participantsCount = action.payload.count ?? state.participantsCount;
            //     state.participantsStatus = action.payload.status ?? state.participantsStatus;
            // }
            // if (action.payload?.game) {
            //     state.current = action.payload.game;
            // }
        },
        startFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },

        activateReq(state, _action: PayloadAction<{ gameId: number }>) {
            state.processing = true;
            state.error = null;
        },
        activateSuccess(state, action: PayloadAction<{ game?: Game } | undefined>) {
            state.processing = false;
            if (action.payload?.game) state.current = action.payload.game
        },
        activateFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },

        lockReq(state, _action: PayloadAction<{ gameId: number }>) {
            state.processing = true;
            state.error = null;
        },
        lockSuccess(state, action: PayloadAction<{ game?: Game } | undefined>) {
            state.processing = false;
            if (action.payload?.game) state.current = action.payload.game;
        },
        lockFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },
        // в reducers блока createSlice
        updateGameReq(state, _action: PayloadAction<{ gameId: number; payload: Partial<Game>; method?: "PUT" | "PATCH" }>) {
            state.processing = true;
            state.error = null;
        },
        updateGameSuccess(state, action: PayloadAction<{ game: Game }>) {
            state.processing = false;
            const updated = action.payload.game;
            // обновляем current, если это он
            if (state.current && state.current.id === updated.id) {
                state.current = updated;
            }
            // обновляем в списке
            state.list = state.list.map(g => (g.id === updated.id ? updated : g));
        },
        updateGameFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },

        nextReq(state, _action: PayloadAction<{ gameId: number }>) {
            state.processing = true;
            state.error = null;
        },
        nextSuccess(state, action: PayloadAction<{ game?: Game } | undefined>) {
            // nextSuccess(state) {

            state.processing = false;
            if (action.payload?.game) state.current = action.payload.game;
        },
        nextFail(state, action: PayloadAction<any>) {
            state.processing = false;
            state.error = action.payload;
        },

        setGamePage(state, action: PayloadAction<number>) {
            state.page = action.payload;
        },
        setClientsPageSize(state, action: PayloadAction<number>) {
            state.pageSize = action.payload;
        },
    }
});

export const {
    fetchGamesReq, fetchGamesSuccess, fetchGamesFail,
    createGameReq, createGameSuccess, createGameFail,
    setCurrentGame, setWinners,
    fetchParticipantsReq, fetchParticipantsSuccess, fetchParticipantsFail,
    drawReq, drawSuccess, drawFail,
    startReq, startSuccess, startFail, deleteGameReq, deleteGameSuccess, deleteGameFail,
    activateReq, activateSuccess, activateFail,
    lockReq, lockSuccess, lockFail,updateGameReq, updateGameSuccess, updateGameFail,
    nextReq, nextSuccess, nextFail, setGamePage, setClientsPageSize,
} = gamesSlice.actions;

export default gamesSlice.reducer;
