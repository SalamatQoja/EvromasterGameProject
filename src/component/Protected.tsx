// import React from "react";
// import { Navigate } from "react-router-dom";
// // import { useSelector } from "react-redux";
// import { useAppSelector } from "../hook";
// // import type { RootState } from "../store/store";
// import { CircularProgress, Box } from "@mui/material";

// interface ProtectedRouteProps {
//     children: React.ReactNode;
//     allowedRoles?: string[]; // если не указан — доступ по любому залогиненному
// }


// export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
//     // ожидаем, что ваш auth slice хранит accessToken / user / loading
//     const { access, user, loading } = useAppSelector((s: any) => s.auth ?? s.Authorzitaion ?? {});


//     // показываем спиннер если есть токен, но profile ещё загружается
//     if (loading && access && !user) {
//         return (
//             <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
//                 <CircularProgress />
//             </Box>
//         );
//     }


//     // неаутентифицирован
//     if (!access) return <Navigate to="/" replace />;


//     // проверка ролей
//     if (allowedRoles && user) {
//         const allowed = allowedRoles.map((r) => r.toString().toLowerCase());
//         const userRole = (user.role ?? "").toString().toLowerCase();
//         if (!allowed.includes(userRole)) {
//             function roleToLanding(_userRole: any): import("react-router").To {
//                 throw new Error("Function not implemented.");
//             }

//             // редирект на рут или на страницу по роли
//             return <Navigate to={roleToLanding(userRole)} replace />;
//         }
//     }


//     return <>{children}</>;
// };import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../hook'; // mos yo'lni tekshiring
import type { Role } from '../constants/role';

interface Props {
    children: React.ReactElement;
    allowedRoles?: Role[]; // agar undefined -> faqat auth kerak
}

/**
 * ProtectedRoute:
 * - agar user yo'q -> / (login)
 * - agar user bor lekin role ruxsat bermasa -> /no-access
 * - aks holda render children
 */
export const ProtectedRoute: React.FC<Props> = ({ children, allowedRoles }) => {
    const user = useAppSelector((s: any) => s.auth?.user ?? s.Authorzitation?.user ?? null);
    // const initialized = useAppSelector((s: any) => s.auth?.initialized ?? s.Authorzitation?.initialized ?? false);
    // const access = useAppSelector((s: any) => s.auth?.access ?? s.Authorzitation?.access ?? null);

    // if (access && !initialized) {
    //     return null; // or <Spinner />
    // }


    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role as Role)) {
        return <Navigate to="/no-access" replace />;
    }

    return children;
};
