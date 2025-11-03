
import { refreshTokenApi } from "../Api/Api"; // ваш refresh API
import { store } from "../store/store"; // убедитесь, что store экспортируется как `export const store = ...`
import { refreshSuccess, refreshFail, logout } from "../Authorzitaion/AuthorSlice";


let refreshPromise: Promise<any> | null = null;

function getAccess() {
    return localStorage.getItem("accessToken");
}
function getRefresh() { return localStorage.getItem("refreshToken"); }


export async function fetchWithAuth(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
    // prepare headers
    const headers = new Headers(init.headers || {});
    const token = getAccess();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (!headers.get("Content-Type")) headers.set("Content-Type", "application/json");

    // console.debug("[fetchWithAuth] request", { url: String(input), method: init.method ?? "GET", headers: Object.fromEntries(headers.entries()), body: init.body });

    let res = await fetch(input, { ...init, headers });

    if (res.status !== 401) return res;

    const refresh = getRefresh();
    if (!refresh) {
        store.dispatch(logout());
        return res;
    }

    try {

        if (!refreshPromise) {
            refreshPromise = (async () => {
                const newData = await refreshTokenApi(refresh);

                if (newData.access) localStorage.setItem("accessToken", newData.access);
                if (newData.refresh) localStorage.setItem("refreshToken", newData.refresh);
                store.dispatch(refreshSuccess({ access: newData.access, refresh: newData.refresh }));
                refreshPromise = null;
                return newData;
            })();
        }

        const newData = await refreshPromise;

        if (!newData?.access) {
            store.dispatch(refreshFail("No new access token"));
            store.dispatch(logout());
            return res;
        }
        const retryHeaders = new Headers(init.headers || {});
        retryHeaders.set("Authorization", `Bearer ${newData.access}`);
        if (!retryHeaders.get("Content-Type")) retryHeaders.set("Content-Type", "application/json");
        console.log("retryHead", retryHeaders);

        // console.debug("[fetchWithAuth] retry request", { url: String(input), method: init.method ?? "GET", headers: Object.fromEntries(retryHeaders.entries()), body: init.body });

        const retryRes = await fetch(input, { ...init, headers: retryHeaders });
        // if (!retryRes.ok) {
        //     const txt = await readResponseTextSafe(retryRes);
        //     console.warn(`[fetchWithAuth] retry non-ok ${retryRes.status}`, txt);
        // }

        return retryRes;
    } catch (err) {
        store.dispatch(refreshFail("Refresh failed"));
        store.dispatch(logout());
        return res; // return original 401 response (or you can throw)
    } finally {
        if (refreshPromise && typeof refreshPromise.then === "function") {
        }
    }
}
// fetchWithAuth.ts (замени текущую реализацию)
// import { refreshTokenApi } from "../Api/Api";
// import { store } from "../store/store";
// import { refreshSuccess, refreshFail, logout } from "../Authorzitaion/AuthorSlice";

// /** parse response safely to JSON or plain text */
// async function parseJsonSafe(res: Response) {
//     const text = await res.text();
//     try { return text ? JSON.parse(text) : null; } catch { return text; }
// }

// let refreshPromise: Promise<any> | null = null;

// function getAccess() { return localStorage.getItem("accessToken"); }
// function getRefresh() { return localStorage.getItem("refreshToken"); }

// export async function fetchWithAuth(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
//     // build headers
//     const baseHeaders = new Headers(init.headers || {});
//     const token = getAccess();
//     if (token) baseHeaders.set("Authorization", `Bearer ${token}`);
//     if (!baseHeaders.get("Content-Type")) baseHeaders.set("Content-Type", "application/json");

//     // log request (body may be a string)
//     try {
//         const debugBody = init.body ?? (init.body === null ? null : undefined);
//         console.debug("[fetchWithAuth] REQUEST", {
//             url: String(input),
//             method: init.method ?? "GET",
//             headers: Object.fromEntries(baseHeaders.entries()),
//             body: debugBody
//         });
//     } catch (e) { console.debug("[fetchWithAuth] REQUEST (failed to stringify debug)", e); }

//     // wrapper to perform fetch and attach debug info
//     async function doFetch(headers: Headers) {
//         try {
//             const res = await fetch(input, { ...init, headers });
//             const parsed = await parseJsonSafe(res);
//             console.debug("[fetchWithAuth] RESPONSE", {
//                 url: String(input),
//                 status: res.status,
//                 ok: res.ok,
//                 body: parsed
//             });
//             return { res, parsed };
//         } catch (networkErr) {
//             console.error("[fetchWithAuth] network error fetching", String(input), networkErr);
//             throw networkErr;
//         }
//     }

//     // first attempt
//     const { res: firstRes, parsed: firstBody } = await doFetch(baseHeaders);
//     if (firstRes.status !== 401) {
//         // if server returned 500, still return response to caller so saga can read body;
//         // but to help debugging, throw an Error for 5xx (optional) or just return res.
//         return firstRes;
//     }

//     // 401 -> attempt refresh
//     const refresh = getRefresh();
//     if (!refresh) {
//         store.dispatch(logout());
//         return firstRes;
//     }

//     try {
//         if (!refreshPromise) {
//             refreshPromise = (async () => {
//                 try {
//                     console.debug("[fetchWithAuth] refreshing token...");
//                     const newData = await refreshTokenApi(refresh);
//                     if (newData.access) localStorage.setItem("accessToken", newData.access);
//                     if (newData.refresh) localStorage.setItem("refreshToken", newData.refresh);
//                     store.dispatch(refreshSuccess({ access: newData.access, refresh: newData.refresh }));
//                     return newData;
//                 } catch (e) {
//                     // rethrow to be handled below
//                     throw e;
//                 } finally {
//                     // we won't null here — we null in finally block of outer try/catch to avoid races
//                 }
//             })();
//         }

//         const newData = await refreshPromise;
//         // clear promise now that refresh finished
//         refreshPromise = null;

//         if (!newData?.access) {
//             store.dispatch(refreshFail("No new access token"));
//             store.dispatch(logout());
//             return firstRes;
//         }

//         // retry original request with new token
//         const retryHeaders = new Headers(init.headers || {});
//         retryHeaders.set("Authorization", `Bearer ${newData.access}`);
//         if (!retryHeaders.get("Content-Type")) retryHeaders.set("Content-Type", "application/json");

//         console.debug("[fetchWithAuth] retrying original request with new token");
//         const { res: retryRes, parsed: retryBody } = await doFetch(retryHeaders);
//         return retryRes;
//     } catch (err: any) {
//         console.error("[fetchWithAuth] refresh failed", err);
//         // cleanup and logout
//         refreshPromise = null;
//         store.dispatch(refreshFail("Refresh failed"));
//         store.dispatch(logout());
//         // return original 401 response so caller can handle
//         return firstRes;
//     }
// }
