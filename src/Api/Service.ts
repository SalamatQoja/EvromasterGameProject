import { api } from "./Api";
import type { CreateEmployeePayload, EmployeesListResponse, EmployeeResponse, StoreInfo } from "../Employee/EmployeeType";
import type { StoreResponse, StorePayload, StorelistResponse } from "../Stories/StoriesType";
import type { ClientsListResponse, CreateclientPayload, ClearBonusesPayload, ClearBonusesResponse, ClientResponse } from "../Clients/CreatyeClienType";
import type { CreatePurchasesPayload, PurchasesResponse, PurchasesListResponse, UpdatePayload } from "../Purchases/CreatePurchaseType";
import type { Game, ParticipantsResponse, Winner, WinnersResponse } from "../Games/createGames";
import type { LoginPayload, LoginResponse, GetCurrentProfile } from "../Authorzitaion/AuthorType";
import { BASE_URL } from "./Api";

export async function loginApi(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/game-api/token/", payload);
    return data;
}

export async function getCurrentProfileApi(): Promise<GetCurrentProfile> {
    const { data } = await api.get<GetCurrentProfile>("/game-api/employees/me/");
    return data;
}

export async function logoutApi(refresh?: string): Promise<boolean> {
    try {
        const { status } = await api.post("/auth/logout/", { refresh });
        return status === 200;
    } catch {
        return false;
    }
}


export async function createStoreApi(payload: StorePayload): Promise<StoreResponse> {
    const { data } = await api.post<StoreResponse>("/game-api/stores/", payload);
    return data;
}

export async function getFetchStoresApi(params?: Record<string, string | number | undefined>): Promise<StorelistResponse> {
    const { data } = await api.get<StorelistResponse>("/game-api/stores/", { params });
    return data;
}


export async function createEmployeeApi(payload: CreateEmployeePayload): Promise<EmployeeResponse> {
    const { data } = await api.post<EmployeeResponse>("/game-api/employees/", payload);
    return data;
}

export async function getEmployeesApi(params?: Record<string, string | number | undefined>): Promise<EmployeesListResponse> {
    const { data } = await api.get<EmployeesListResponse>("/game-api/employees/", { params });
    return data;
}


export async function getStoresApi(
    search?: string,
    page_size = 20
): Promise<StoreInfo[]> {
    const params: Record<string, string | number> = { page_size };
    if (search) params.search = search;

    const { data } = await api.get("/game-api/stores/", { params });

    // API может вернуть либо массив, либо объект с `results`
    if (Array.isArray(data)) return data as StoreInfo[];
    if (data && Array.isArray(data.results)) return data.results as StoreInfo[];
    return [];
}

export async function updateStoreApi(storeId: number) {
    const { data } = await api.put<UpdatePayload>(`/game-api/stores/${storeId}/`);
    return data;
}

export async function createClientsApi(payload: CreateclientPayload): Promise<ClientResponse> {
    const { data } = await api.post<ClientResponse>("/game-api/clients/", payload);
    return data;
}

export async function getClientApi(params?: Record<string, string | number | undefined>): Promise<ClientsListResponse> {
    const { data } = await api.get<ClientsListResponse>("/game-api/clients/", { params });
    return data;
}

export async function clearBonusesApi(payload: ClearBonusesPayload): Promise<ClearBonusesResponse> {
    const { data } = await api.post<ClearBonusesResponse>("/game-api/clients/clear-bonuses/", payload);
    return data;
}

// export async function deleteClientApi(clientId: number): Promise<void> {
//     await api.delete(`/game-api/clients/${clientId}/`);
// }
// export async function deleteClientApi(clientId: number): Promise<void> {
//     const url = `${BASE_URL}/game-api/clients/${clientId}/`; // обязательно слэш
//     const res = await api.delete(url);
//     if (!res.status || res.status >= 400) {
//         const errBody = res.data ?? "Delete failed";
//         throw new Error(`Delete client failed: ${errBody}`);
//     }
// }
export async function deleteClientApi(clientId: number): Promise<void> {
    if (!clientId) throw new Error("Invalid clientId");

    const url = `${BASE_URL}/game-api/clients/${clientId}/`; // слэш обязателен
    const res = await api.delete(url);

    if (!res.status || res.status >= 400) {
        const errBody = res.data ?? "Delete failed";
        throw new Error(`Delete client failed: ${errBody}`);
    }
}



export async function createPurchaseApi(payload: CreatePurchasesPayload): Promise<PurchasesResponse> {
    const { data } = await api.post<PurchasesResponse>("/game-api/purchases/", payload);
    return data;
}

export async function getPurchasesApi(params?: Record<string, string | number | undefined>): Promise<PurchasesListResponse> {
    const { data } = await api.get<PurchasesListResponse>("/game-api/purchases/", { params });
    return data;
}

export async function createGameApi(payload: any): Promise<Game> {
    const { data } = await api.post<Game>("/game-api/games/", payload);
    return data;
}

export async function deleteGameApi(clientId: number): Promise<void> {
    await api.delete(`/game-api/games/${clientId}/`);
}

const BASE_PATH = "/game-api/games";

/** 🔹 Получить список игр */
export async function getGamesApi(page = 1, page_size = 10) {
    const { data } = await api.get(`${BASE_PATH}/`, {
        params: { page, page_size },
    });
    // data expected: {count, next, previous, results: []}
    return data;
}

/** 🔹 Активировать игру */
export async function activateGameApi(gameId: number) {
    const { data } = await api.post(`${BASE_PATH}/${gameId}/activate/`);
    return data;
}

/** 🔹 Заблокировать игру */
export async function lockGameApi(gameId: number) {
    const { data } = await api.post(`${BASE_PATH}/${gameId}/lock/`);
    return data;
}

/** 🔹 Обновить игру (PUT или PATCH) */
export async function updateGameApi(
    gameId: number,
    payload: Partial<Game>,
    method: "PUT" | "PATCH" = "PATCH"
): Promise<Game> {
    const { data } =
        method === "PUT"
            ? await api.put(`${BASE_PATH}/${gameId}/`, payload)
            : await api.patch(`${BASE_PATH}/${gameId}/`, payload);
    return data;
}

/** 🔹 Стартовать игру */
export async function startGameApi(gameId: number) {
    const { data } = await api.post(`${BASE_PATH}/${gameId}/start/`);
    return data;
}

/** 🔹 Провести розыгрыш победителя */
export async function drawWinnerApi(gameId: number): Promise<Winner> {
    const { data } = await api.post(`${BASE_PATH}/${gameId}/draw/`);
    return data;
}

/** 🔹 Получить участников игры */
export async function getParticipantsApi(gameId: number): Promise<ParticipantsResponse> {
    const { data } = await api.get(`${BASE_PATH}/${gameId}/participants/`);
    return data.results ?? data;
}

/** 🔹 Получить победителей */
export async function getWinnersApi(gameId: number): Promise<WinnersResponse> {
    try {
        const { data } = await api.get(`${BASE_PATH}/${gameId}/winners/`);
        return data;
    } catch (err: any) {
        // fallback на старый endpoint
        try {
            const { data } = await api.get(`/game-api/${gameId}/winners/`);
            return data;
        } catch {
            throw new Error("Winners endpoint not available");
        }
    }
}

/** 🔹 Следующий приз */
export async function nextPrizeApi(gameId: number) {
    const { data } = await api.post(`${BASE_PATH}/${gameId}/next/`);
    return data;
}

