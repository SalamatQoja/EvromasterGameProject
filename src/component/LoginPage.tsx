
import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Button, CircularProgress, InputAdornment, IconButton, Typography, Container } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hook"; // ваш кастомный hook
import { loginReq, fetchProfileRequest } from "../Authorzitaion/AuthorSlice"; // поправьте путь при необходимости
import "../Css/Login.css";

type FormValues = {
    phone_number: string;
    password: string;
};


function getRouteForRole(role?: string): string | null {
    if (!role) return null;
    const r = String(role).trim().toLowerCase();
    switch (r) {
        case "superadmin":
            return "/superadmin";
        case "store_admin":
        case "store_admin":
        case "storeadmin":
            return "/store_admin";
        case "seller":
            return "/seller";
        default:
            return null; // unknown role -> don't navigate
    }
}


export const LoginForm: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    // const location = useLocation();
    // const initialized = useAppSelector((s: any) => s.auth?.initialized ?? s.Authorzitation?.initialized ?? false);

    const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
        mode: "onSubmit",
        defaultValues: { phone_number: "", password: "" }
    });

    // Подстройте под ваш слайс: Authorzitation или auth
    const { loading, error, user, access } = useAppSelector((s: any) => s.Authorzitation ?? s.auth ?? {});
    const [showPassword, setShowPassword] = useState(false);
    const toggleShowPassword = () => setShowPassword(s => !s);

    // Нормализация телефона: удаляем пробелы и скобки (подставьте логику нужного формата)
    const normalizePhone = (v?: string) => (v ? v.replace(/\s+/g, "") : "");

    // Когда access появился, но user нет — диспатчим fetchProfileRequest
    useEffect(() => {
        if (access && !user) {
            dispatch(fetchProfileRequest());
        }
    }, [access, user, dispatch]);

    // useEffect(() => {
    //     if (user) {
    //         if (user.role === "superadmin") {
    //             navigate("/superadmin/clients", { replace: true });
    //         }
    //         else if (user.role === "store_admin") navigate("/store_admin/clients", { replace: true })
    //         else if (user.role === "seller") {
    //             navigate("/seller/clients", { replace: true });
    //         }
    //     }
    // }, [user, navigate]);
    useEffect(() => {
        const role = user?.role;
        const route = getRouteForRole(role);

        if (route) {
            // optionally: prevent navigating away if already on some allowed path
            // example: don't redirect if already in admin area
            // if (!location.pathname.startsWith(`/${role}`)) { ... }

            navigate(route, { replace: true });
        } else if (user && !route) {
            // user is present but role unknown — you may want to show an error or logout
            console.warn("Unknown user role:", user.role);
            // optionally: dispatch(logout()) or show message
        }
    }, [user, navigate]);

    // useEffect(() => {
    //     if (!initialized) return; // wait until auth validation finished

    //     const route = getRouteForRole(user?.role);

    //     if (route) {
    //         // avoid unnecessary navigation if already on the target path
    //         if (location.pathname !== route) {
    //             navigate(route, { replace: true });
    //         }
    //     } else if (user && !route) {
    //         console.warn("Unknown user role:", user?.role);
    //         // optionally: dispatch(logout()) or show message
    //     }
    // }, [initialized, user, navigate, location.pathname]);


    // Навигация после появления user
    // useEffect(() => {
    //     if (!user) return;
    //     // проверяем роль и редиректим
    //     if (user.role === "adminpanel") {
    //         navigate('/adminpanel', { replace: true });
    //     } else if (user.role === 'storeadmin') {
    //         navigate('/store', { replace: true });
    //     } else {
    //         navigate('/', { replace: true });
    //     }
    // }, [user, navigate]);
    // Навигация после появления user (ждём user в state)

    // локальный state для переключателя видимости пароля


    const onSubmit = (data: FormValues) => {
        const phone = normalizePhone(data.phone_number);
        const password = data.password ?? "";
        if (!phone || !password) return;
        dispatch(loginReq({ phone_number: phone, password }));
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            className="login-form"
            noValidate
            autoComplete="off"
        >
            <Container style={{ width: 360, display: "flex", flexDirection: "column", gap: 18 }}
                className="login-container">
                <Typography variant="h5" style={{ marginTop: 18, color: "gray" }}>Войти</Typography>
                <Controller
                    name="phone_number"
                    control={control}
                    rules={{
                        required: "Введите номер телефона",
                        validate: v => /^\+998\d{9}$/.test(v || "") || "Формат: +998XXXXXXXXX"
                    }}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            label="Телефон"
                            placeholder="+998991234567"
                            variant="outlined"
                            error={!!errors.phone_number}
                            helperText={errors.phone_number ? (errors.phone_number.message as string) : ""}
                            fullWidth
                            inputMode="tel"
                            autoComplete="tel"
                            size="small"
                        />
                    )}
                />

                <Controller
                    name="password"
                    control={control}
                    rules={{ required: "Введите пароль" }}
                    render={({ field }) => (
                        <TextField
                            {...field}
                            label="Пароль"
                            type={showPassword ? "text" : "password"}
                            variant="outlined"
                            size="small"
                            error={!!errors.password}
                            helperText={errors.password ? (errors.password.message as string) : ""}
                            fullWidth
                            autoComplete="current-password"
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton aria-label="toggle password visibility" onClick={toggleShowPassword} edge="end">
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />
                    )}
                />

                <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    style={{ borderRadius: 10 }}
                    disabled={loading || isSubmitting}
                    startIcon={loading ? <CircularProgress size={18} /> : undefined}
                >
                    {loading ? "Входим..." : "Войти"}
                </Button>

                {error && (
                    <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                        {typeof error === "string" ? error : JSON.stringify(error)}
                    </Typography>
                )}
            </Container>
        </Box>

    );
};

export default LoginForm;
