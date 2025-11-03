// // import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
// // import type { Game, Participant, Winner } from '../Games/createGames';


// // type State = {
// //     items: Game[];
// //     count: number;
// //     loading: boolean;
// //     participantsByGame: Record<number, Participant[]>;
// //     winnersByGame: Record<number, Winner[]>;
// //     loadingById: Record<string, boolean>;
// //     error?: string | null;
// // }



// // const initialState: State = {
// //     items: [],
// //     count: 0,
// //     loading: false,
// //     participantsByGame: {},
// //     winnersByGame: {},
// //     loadingById: {},
// //     error: null,
// // };

// // const slice = createSlice({
// //     name: 'games',
// //     initialState,
// //     reducers: {
// //         fetchGamesRequest(state) {
// //             state.loading = true;
// //             state.error = null;
// //         },
// //         fetchGamesSuccess(state, action: PayloadAction<{ items: Game[]; count: number }>) {
// //             state.loading = false;
// //             state.items = action.payload.items;
// //             state.count = action.payload.count;
// //         },
// //         fetchGamesFailure(state, action: PayloadAction<string>) {
// //             state.loading = false;
// //             state.error = action.payload;
// //         },
// //         fetchParticipantsRequest(_state, _action: PayloadAction<{ id: number }>) {
// //             // noop: saga will handle
// //         },
// //         fetchParticipantsSuccess(state, action: PayloadAction<{ id: number; participants: Participant[] }>) {
// //             state.participantsByGame[action.payload.id] = action.payload.participants;
// //         },
// //         fetchParticipantsFailure(state, action: PayloadAction<{ id: number; error: string }>) {
// //             state.error = action.payload.error;
// //         },
// //         fetchWinnersRequest(_state, _action: PayloadAction<{ id: number }>) { },
// //         fetchWinnersSuccess(state, action: PayloadAction<{ id: number; winners: Winner[] }>) {
// //             state.winnersByGame[action.payload.id] = action.payload.winners;
// //         },
// //         fetchWinnersFailure(state, action: PayloadAction<{ id: number; error: string }>) {
// //             state.error = action.payload.error;
// //         },
// //         createGameRequest(state, _action: PayloadAction<Partial<Game>>) { state.loading = true; },
// //         createGameSuccess(state, action: PayloadAction<Game>) {
// //             state.loading = false; state.items = [action.payload, ...state.items]; state.count += 1;
// //         },
// //         createGameFailure(state, action: PayloadAction<string>) { state.loading = false; state.error = action.payload; },



// //         // start/draw/postPrize requests (saga triggers)
// //         startGameRequest(_state, _action: PayloadAction<{ id: number }>) { },
// //         startGameSuccess(state, action: PayloadAction<Game>) {
// //             const idx = state.items.findIndex((g) => g.id === action.payload.id);
// //             if (idx >= 0) state.items[idx] = action.payload;
// //         },
// //         startGameFailure(state, action: PayloadAction<{ id: number; error: string }>) {
// //             state.error = action.payload.error;
// //         },
// //         drawGameRequest(_state, _action: PayloadAction<{ id: number }>) { },
// //         drawGameSuccess(state, action: PayloadAction<{ id: number; winners: Winner[]; game?: Game }>) {
// //             state.winnersByGame[action.payload.id] = action.payload.winners;
// //             if (action.payload.game) {
// //                 const idx = state.items.findIndex((g) => g.id === action.payload.game!.id);
// //                 if (idx >= 0) state.items[idx] = action.payload.game!;
// //             }
// //         },
// //         drawGameFailure(state, action: PayloadAction<{ id: number; error: string }>) {
// //             state.error = action.payload.error;
// //         },


// //         postPrizeRequest(_state, _action: PayloadAction<{ id: number; payload: any }>) { },
// //         postPrizeSuccess(state, action: PayloadAction<{ id: number; winners?: Winner[]; game?: Game }>) {
// //             if (action.payload.winners) state.winnersByGame[action.payload.id] = action.payload.winners;
// //             if (action.payload.game) {
// //                 const idx = state.items.findIndex((g) => g.id === action.payload.game!.id);
// //                 if (idx >= 0) state.items[idx] = action.payload.game!;
// //             }
// //         },
// //         postPrizeFailure(state, action: PayloadAction<{ id: number; error: string }>) {
// //             state.error = action.payload.error;
// //         },


// //         // helpers
// //         setLoadingById(state, action: PayloadAction<{ key: string; value: boolean }>) {
// //             state.loadingById[action.payload.key] = action.payload.value;
// //         },


// //         updateGame(state, action: PayloadAction<Game>) {
// //             const idx = state.items.findIndex((g) => g.id === action.payload.id);
// //             if (idx >= 0) state.items[idx] = action.payload;
// //             else state.items.unshift(action.payload);
// //         },
// //         setError(state, action: PayloadAction<string | null>) {
// //             state.error = action.payload;
// //         },
// //         setGameStatusOptimistic(state, action: PayloadAction<{ id: number; status: string; }>) {
// //             const g = state.items.find(x => x.id === action.payload.id);
// //             if (g) g.status = action.payload.status;
// //         }
// //     },
// // });

// // export const gamesActions = slice.actions;
// // export default slice.reducer;

// // src/store/gamesSlice.ts
// import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
// import type { Game, Participant, Winner } from "../Games/createGames";

// interface GamesState {
//     list: Game[];
//     current?: Game | null;
//     participants: Participant[];
//     winners: Winner[];
//     loading: boolean;
//     error?: any;
// }
// const initial: GamesState = { list: [], current: null, participants: [], winners: [], loading: false, error: null };

// const Gameslice = createSlice({
//     name: "games",
//     initialState: initial,
//     reducers: {
//         fetchGamesReq(state) { state.loading = true; state.error = null; },
//         fetchGamesSuccess(state, action: PayloadAction<Game[]>) { state.loading = false; state.list = action.payload },
//         fetchGamesFail(state, action: PayloadAction<any>) { state.loading = false; state.error = action.payload },

//         setCurrentGame(state, action: PayloadAction<Game | null>) { state.current = action.payload },

//         fetchParticipantsReq(state) { state.loading = true },
//         fetchParticipantsSuccess(state, action: PayloadAction<Participant[]>) { state.loading = false; state.participants = action.payload },
//         fetchParticipantsFail(state, action: PayloadAction<any>) { state.loading = false; state.error = action.payload },

//         drawReq(state) { state.loading = true },
//         drawSuccess(state, action: PayloadAction<any>) { state.loading = false; state.winners.push(action.payload); },
//         drawFail(state, action: PayloadAction<any>) { state.loading = false; state.error = action.payload },
//         // ... create/activate/lock/start actions similar
//     }
// });

// // export const { /*export actions*/ ...slice.actions } = slice;
// // export default slice.reducer;
// export const {
//     fetchGamesReq, fetchGamesSuccess, fetchGamesFail, setCurrentGame,
//     fetchParticipantsReq, fetchParticipantsSuccess, fetchParticipantsFail,
//     drawReq, drawSuccess, drawFail } = Gameslice.actions;
// export default Gameslice.reducer;

// src/store/gamesSlice.ts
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
