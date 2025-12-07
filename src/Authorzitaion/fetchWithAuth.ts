
// // import { refreshTokenApi } from "../Api/Api"; // ваш refresh API
// import { store } from "../store/store"; // убедитесь, что store экспортируется как `export const store = ...`
// import { refreshSuccess, refreshFail, logout } from "../Authorzitaion/AuthorSlice";


// let refreshPromise: Promise<any> | null = null;

// function getAccess() { return localStorage.getItem("accessToken"); }
// function getRefresh() { return localStorage.getItem("refreshToken"); }


// export async function fetchWithAuth(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
//     // prepare headers
//     const headers = new Headers(init.headers || {});
//     const token = getAccess();
//     if (token) headers.set("Authorization", `Bearer ${token}`);
//     if (!headers.get("Content-Type")) headers.set("Content-Type", "application/json");

//     // console.debug("[fetchWithAuth] request", { url: String(input), method: init.method ?? "GET", headers: Object.fromEntries(headers.entries()), body: init.body });

//     let res = await fetch(input, { ...init, headers });

//     if (res.status !== 401) return res;

//     const refresh = getRefresh();
//     if (!refresh) {
//         store.dispatch(logout());
//         return res;
//     }

//     try {
//         if (!refreshPromise) {
//             refreshPromise = (async () => {
//                 const newData = await refreshToken(refresh);
//                 if (newData.access) localStorage.setItem("accessToken", newData.access);
//                 if (newData.refresh) localStorage.setItem("refreshToken", newData.refresh);
//                 store.dispatch(refreshSuccess({ access: newData.access, refresh: newData.refresh }));
//                 refreshPromise = null;
//                 return newData;
//             })();
//         }

//         const newData = await refreshPromise;

//         if (!newData?.access) {
//             store.dispatch(refreshFail("No new access token"));
//             store.dispatch(logout());
//             return res;
//         }
//         const retryHeaders = new Headers(init.headers || {});
//         retryHeaders.set("Authorization", `Bearer ${newData.access}`);
//         if (!retryHeaders.get("Content-Type")) retryHeaders.set("Content-Type", "application/json");
//         console.log("retryHead", retryHeaders);

//         // console.debug("[fetchWithAuth] retry request", { url: String(input), method: init.method ?? "GET", headers: Object.fromEntries(retryHeaders.entries()), body: init.body });

//         const retryRes = await fetch(input, { ...init, headers: retryHeaders });
//         // if (!retryRes.ok) {
//         //     const txt = await readResponseTextSafe(retryRes);
//         //     console.warn(`[fetchWithAuth] retry non-ok ${retryRes.status}`, txt);
//         // }

//         return retryRes;
//     } catch (err) {
//         store.dispatch(refreshFail("Refresh failed"));
//         store.dispatch(logout());
//         return res; // return original 401 response (or you can throw)
//     } finally {
//         if (refreshPromise && typeof refreshPromise.then === "function") {
//         }
//     }
// }
