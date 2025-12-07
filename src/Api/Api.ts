// src/Api/Api.ts
import axios, { AxiosError } from "axios";
import { store } from "../store/store";
import { refreshSuccess, refreshFail, logout } from "../Authorzitaion/AuthorSlice";

export const BASE_URL = import.meta.env.VITE_APP_BASE_URL || "https://xaliq-danaligi.uz:8000";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});


function getRefresh() {
  return localStorage.getItem("refreshToken");
}

function setTokens(access?: string, refresh?: string) {
  if (access) localStorage.setItem("accessToken", access);
  if (refresh) localStorage.setItem("refreshToken", refresh);
}

async function refreshTokenRequest(refresh: string) {
  const res = await axios.post(`${BASE_URL}/game-api/token/refresh/`, { refresh });
  return res.data;
}

// 🔸 Общее состояние refresh-процесса (чтобы не делать несколько запросов параллельно)
let refreshPromise: Promise<any> | null = null;

api.interceptors.request.use((config) => {
  const access = localStorage.getItem("accessToken");
  if (access && config.headers) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    if (error.response?.status != 401) {
      return Promise.reject(error);
    }

    const refresh = getRefresh();
    if (!refresh) {
      store.dispatch(logout());
      return Promise.reject(error);
    }
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const data = await refreshTokenRequest(refresh);
          setTokens(data.access, data.refresh);
          store.dispatch(refreshSuccess({ access: data.access, refresh: data.refresh }));
          refreshPromise = null;
          return data;
        } catch (err) {
          store.dispatch(refreshFail("Refresh failed"));
          store.dispatch(logout());
          refreshPromise = null;
          throw err;
        }
      })();
    }

    try {
      const newData = await refreshPromise;

      if (!newData?.access) {
        store.dispatch(refreshFail("No new access token"));
        store.dispatch(logout());
        return Promise.reject(error);
      }

      // ✅ повторяем исходный запрос с новым токеном
      originalRequest.headers.Authorization = `Bearer ${newData.access}`;
      return api(originalRequest);
    } catch (refreshErr) {
      store.dispatch(logout());
      return Promise.reject(refreshErr);
    }
  }
)

// async function parseJsonSafe(res: Response) {
//   const text = await res.text();
//   if (!text) return null;
//   try {
//     return text ? JSON.parse(text) : null;
//   } catch {
//     return text;

//   }
// }

// function normalizeToken(raw?: string | null) {
//   if (!raw) return null;
//   return String(raw).replace(/(^"|"$)/g, "").trim();
// }

// /** login */
// export async function loginApi(payload: LoginPayload): Promise<LoginResponse & { user?: any }> {
//   const res = await fetch(`${BASE_URL}/game-api/token/`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });

//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Login failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as LoginResponse & { user?: any };
// }

// /** refresh */
// export async function refreshTokenApi(refresh: string): Promise<RefreshResponse & { user?: any }> {
//   const res = await fetch(`${BASE_URL}/game-api/token/refresh/`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ refresh }),
//   });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Refresh failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as RefreshResponse & { user?: any };
// }

// /** get current profile */
// export async function getCurrentProfileApi(access?: string): Promise<GetCurrentProfile> {
//   const raw = access ?? localStorage.getItem("accessToken");
//   const token = normalizeToken(raw);

//   if (!token) {
//     const err: any = new Error("No access token");
//     err.status = 401;
//     throw err;
//   }

//   // debug logs — временно, уберите в проде
//   console.debug("[getCurrentProfileApi] BASE_URL:", BASE_URL);
//   console.debug("[getCurrentProfileApi] token prefix:", token.slice(0, 12));
//   const url = `${BASE_URL}/game-api/employees/me/`;
//   console.debug("[getCurrentProfileApi] url:", url);

//   const res = await fetch(url, {
//     method: "GET",
//     headers: {
//       "Content-Type": "application/json",
//       "Accept": "application/json",
//       "Authorization": `Bearer ${token}`,
//     },
//   });

//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     console.warn("[getCurrentProfileApi] failed", res.status, body);
//     const err: any = new Error("Get profile failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }

//   return body as GetCurrentProfile;
// }

// /** optional logout */
// export async function logoutApi(refresh?: string): Promise<boolean> {
//   try {
//     const res = await fetch(`${BASE_URL}/auth/logout/`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ refresh }),
//     });
//     return res.ok;
//   } catch (e) {
//     console.warn("logoutApi error", e);
//     return false;
//   }
// }

// export async function createStoreApi(payload: StorePayload): Promise<StoreResponse> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/stores/`;
//   console.debug("[createStoreApi] payload:", payload);
//   const res = await fetchWithAuth(url, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });
//   const body = await parseJsonSafe(res);
//   console.debug("[createStoreApi] status:", res.status, body);
//   if (!res.ok) {
//     const err: any = new Error("Create store failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as StoreResponse;
// }

// export async function getFetchStoresApi(params?: Record<string, string | number | undefined>): Promise<StorelistResponse> {
//   const qs = params ? "?" + new URLSearchParams(Object.entries(params).filter(([_, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/stores/${qs}`;
//   const res = await fetchWithAuth(url, { method: "GET" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Get stores failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as StorelistResponse;
// }


// export async function createEmployeeApi(payload: CreateEmployeePayload): Promise<EmployeeResponse> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/employees/`;
//   // используем fetchWithAuth чтобы добавить Authorization и автоматический refresh
//   const res = await fetchWithAuth(url, {
//     method: "POST",
//     body: JSON.stringify(payload),
//     headers: { "Content-Type": "application/json" },
//   });

//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Create employee failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as EmployeeResponse;
// }


// /** params например { page: 1, page_size: 20, search: 'ivan', role: 'seller' } */
// export async function getEmployeesApi(params?: Record<string, string | number | undefined>): Promise<EmployeesListResponse> {
//   const qs = params ? "?" + new URLSearchParams(Object.entries(params).filter(([_, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/employees/${qs}`;
//   const res = await fetchWithAuth(url, { method: "GET" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Get employees failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as EmployeesListResponse;
// }

// export async function getStoresApi(search?: string, page_size = 20): Promise<StoreInfo[]> {
//   const params = new URLSearchParams();
//   if (search) params.set("search", String(search));
//   params.set("page_size", String(page_size));
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/stores/?${params.toString()}`;
//   const res = await fetchWithAuth(url, { method: "GET" });
//   const body = await parseJsonSafe(res);

//   if (!res.ok) {
//     const err: any = new Error("Get stores failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }

//   // ожидаем пагинацию: { results: [...] } или простой массив — подстрахуемся:
//   if (Array.isArray(body)) return body as StoreInfo[];
//   if (body && Array.isArray(body.results)) return body.results as StoreInfo[];
//   return [];
// }

// // example: update store (PUT /game-api/stores/{id}/)
// export async function updateStoreApi(storeId: number, payload: UpdatePayload) {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/stores/${storeId}/`;
//   const res = await fetchWithAuth(url, {
//     method: "PUT",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload)
//   });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Update store failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body;
// }


// export async function createClientsApi(payload: CreateclientPayload): Promise<ClientResponse> {
//   // const url = `${BASE_URL.replace(/\/$/, "")}/game-api/clients/`
//   const url = `${BASE_URL}/game-api/clients/`
//   const res = await fetchWithAuth(url, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),

//   });

//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Create Clients failed");
//     err.status = res.body;
//     err.body = body;
//     throw err;
//   }
//   return body as ClientResponse;
// }

// export async function getClientApi(params?: Record<string, string | number | undefined>): Promise<ClientsListResponse> {
//   const question = params ? "?" + new URLSearchParams(Object.entries(params).filter(([_, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
//   const url = `${BASE_URL.replace(/\$/, "")}/game-api/clients/${question}`;
//   console.log("clientSApi", url);
//   const res = await fetchWithAuth(url, { method: "GET", });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Get clients failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as ClientsListResponse;
// }


// export async function clearBonusesApi(payload: ClearBonusesPayload): Promise<ClearBonusesResponse> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/clients/clear-bonuses/`;
//   const res = await fetchWithAuth(url, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),

//   });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Clear bonuses failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as ClearBonusesResponse;
// }

// export async function deleteClientApi(clientId: number): Promise<void> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/clients/${clientId}/`;
//   const res = await fetchWithAuth(url, { method: "DELETE" });
//   // body может быть пустым
//   if (!res.ok && res.status !== 204) {
//     const body = await parseJsonSafe(res);
//     const err: any = new Error("Delete client failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return;
// }


// export async function createPurchaseApi(payload: CreatePurchasesPayload): Promise<PurchasesResponse> {
//   console.debug("createPurchase", payload);

//   // const normalized = {
//   //   ...payload,
//   //   // Если сервер принимает число — НЕ форматируем в строку!
//   //   amount:
//   //     typeof payload.amount === "number"
//   //       ? payload.amount
//   //       : parseFloat(payload.amount),
//   // };

//   // console.log("createPurchaseApi → body", JSON.stringify(normalized, null, 2));
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/purchases/`;

//   const res = await fetchWithAuth(url, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//     // const body = await parseJsonSafe(res);
//   });

//   // console.log("PuschaseApi", res);

//   const body = await parseJsonSafe(res);
//   console.log("createPurchaseApi", res.status, "body", body);
//   // const body = await (async () => {
//   //   try { return await res.json(); } catch { return await res.text(); }
//   // })();

//   // console.log("createPurchaseApi response", res.status, body);
//   if (!res.ok) {
//     console.error("createPurchaseApi failed", { status: res.status, body });
//     const err: any = new Error("Create purchase failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as PurchasesResponse;
// }

// export async function getPurchasesApi(params?: Record<string, string | number | undefined>): Promise<PurchasesListResponse> {
//   const qs = params ? "?" + new URLSearchParams(Object.entries(params).filter(([_, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
//   // const url = `${BASE_URL.replace(/\/$/, "")}/game-api/purchases/${qs}`;
//   const res = await fetchWithAuth(`${BASE_URL}/game-api/purchases/`, { method: "GET" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Get purchases failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as PurchasesListResponse;
// }

// export async function createGameApi(payload: any): Promise<Game> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/`;
//   const res = await fetchWithAuth(url, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });
//   const body = await parseJsonSafe(res);
//   console.debug("[createGameApi]", res.status, body);

//   if (!res.ok) {
//     const err: any = new Error("Create game failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }

//   return body as Game;
// }

// export async function deleteGameApi(gameIdId: number): Promise<void> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameIdId}/`;
//   const res = await fetchWithAuth(url, { method: "DELETE" });
//   // body может быть пустым
//   if (!res.ok && res.status !== 204) {
//     const body = await parseJsonSafe(res);
//     const err: any = new Error("Delete client failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return;
// }

// export async function getGamesApi(page = 1, page_size = 10) {
//   const url = `${BASE_URL}/game-api/games/?page=${page}&page_size=${page_size}`;
//   const res = await fetchWithAuth(url, { method: "GET" });
//   // безопасно читаем один раз
//   const body = await (async () => {
//     try { return await res.json(); } catch { return null; }
//   })();

//   if (!res.ok) {
//     const err: any = new Error("Get games failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   // body expected: {count, next, previous, results: []}
//   return body;
// }


// // ✅ Активировать игру
// export async function activateGameApi(gameId: number): Promise<any> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/activate/`;
//   const res = await fetchWithAuth(url, { method: "POST" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Activate failed");
//     err.body = body;
//     throw err;
//   }
//   return body;
// }

// // ✅ Заблокировать игру
// export async function lockGameApi(gameId: number) {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/lock/`;
//   const res = await fetchWithAuth(url, { method: "POST" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Lock failed");
//     err.body = body;
//     throw err;
//   }
//   return body;
// }

// // Api/gamesApi.ts (добавьте)
// export async function updateGameApi(gameId: number, payload: Partial<Game>, _method: "PUT" | "PATCH" = "PATCH"): Promise<Game> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/`;
//   const res = await fetchWithAuth(url, {
//     method: "PUT",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });

//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Update game failed");
//     err.status = res.status;
//     err.body = body;
//     throw err;
//   }
//   return body as Game;
// }


// // ✅ Старт игры
// export async function startGameApi(gameId: number) {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/start/`;
//   const res = await fetchWithAuth(url, { method: "POST" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Start failed");
//     err.body = body;
//     throw err;
//   }
//   return body;
// }

// // ✅ Провести розыгрыш победителя
// export async function drawWinnerApi(gameId: number): Promise<Winner> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/draw/`;
//   const res = await fetchWithAuth(url, { method: "POST" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Draw failed");
//     err.body = body;
//     throw err;
//   }
//   return body as Winner;
// }

// // ✅ Получить участников игры
// export async function getParticipantsApi(gameId: number): Promise<ParticipantsResponse> {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/participants/`;
//   const res = await fetchWithAuth(url, { method: "GET" });
//   const body = await parseJsonSafe(res);
//   console.debug("getParticipantsApi", res.status, body);

//   if (!res.ok) {
//     const err: any = new Error("Get participants failed");
//     err.body = body;
//     throw err;
//   }

//   return body.results ?? body as ParticipantsResponse;
// }

// // ✅ Получить победителей
// export async function getWinnersApi(gameId: number): Promise<WinnersResponse> {
//   const urls = [
//     `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/winners/`,
//     `${BASE_URL.replace(/\/$/, "")}/game-api/${gameId}/winners/`
//   ];

//   for (const url of urls) {
//     try {
//       const res = await fetchWithAuth(url, { method: "GET" });
//       const body = await parseJsonSafe(res);
//       if (!res.ok && res.status >= 400 && res.status < 500) continue;
//       if (!res.ok) {
//         const err: any = new Error("Get winners failed");
//         err.status = res.status;
//         err.body = body;
//         throw err;
//       }
//       return body as WinnersResponse;
//     } catch (e) {
//       if (url === urls[urls.length - 1]) throw e;
//     }
//   }
//   throw new Error("Winners endpoint not available");
// }

// // ✅ Следующий приз
// export async function nextPrizeApi(gameId: number) {
//   const url = `${BASE_URL.replace(/\/$/, "")}/game-api/games/${gameId}/next/`;
//   const res = await fetchWithAuth(url, { method: "POST" });
//   const body = await parseJsonSafe(res);
//   if (!res.ok) {
//     const err: any = new Error("Next failed");
//     err.body = body;
//     throw err;
//   }
//   return body;
// }


// export const fetchParticipants = (id: number) => client.get<Participant[]>(`/game-api/games/${id}/participants/`);
// export const fetchWinners = (id: number) => client.get<Winner[]>(`/game-api/games/${id}/winners/`);
// export const startGame = (id: number) => client.post<Game>(`/game-api/games/${id}/start/`);
// export const drawGame = (id: number) => client.post<DrawResponse>(`/game-api/games/${id}/draw/`);
// export const postPrize = (id: number, payload: any) => client.post(`/game-api/games/${id}/prize/`, payload);