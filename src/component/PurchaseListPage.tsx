// src/components/PurchasesList.tsx
import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hook";
import { fetchPurchasesReq, setPurchasesPage } from "../Purchases/PurchaesSlice";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Pagination, Box, CircularProgress, Typography } from "@mui/material";

const PurchasesList: React.FC = () => {
    const dispatch = useAppDispatch();
    const items = useAppSelector((s: any) => (s.purchases ?? {}).items ?? []);
    const loading = useAppSelector((s: any) => (s.purchases ?? {}).loading ?? false);
    const count = useAppSelector((s: any) => (s.purchases ?? {}).count ?? 0);
    const page = useAppSelector((s: any) => (s.purchases ?? {}).page ?? 1);
    const pageSize = useAppSelector((s: any) => (s.purchases ?? {}).pageSize ?? 20);

    useEffect(() => { dispatch(fetchPurchasesReq({ page, page_size: pageSize })); }, [dispatch]);

    const totalPages = Math.max(1, Math.ceil(count / pageSize));
    const handlePageChange = (_: any, value: number) => {
        dispatch(setPurchasesPage(value));
        dispatch(fetchPurchasesReq({ page: value, page_size: pageSize }));
    };

    return (
        <Box>
            <Typography variant="h6" mb={2}>Покупки</Typography>
            {loading && <CircularProgress />}
            {!loading && items.length === 0 && <div>Покупок нет</div>}
            {!loading && items.length > 0 && (
                <>
                    <TableContainer component={Paper}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>ID</TableCell>
                                    <TableCell>Клиент</TableCell>
                                    <TableCell>Сумма</TableCell>
                                    <TableCell>Бонус</TableCell>
                                    <TableCell>Магазин</TableCell>
                                    <TableCell>Создал</TableCell>
                                    <TableCell>Дата</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.map((p: any) => (
                                    <TableRow key={p.id}>
                                        <TableCell>{p.id}</TableCell>
                                        <TableCell>{p.client?.full_name ?? p.client?.phone_number}</TableCell>
                                        <TableCell>{p.amount}</TableCell>
                                        <TableCell>{p.bonus_awarded}</TableCell>
                                        <TableCell>{p.store?.name}</TableCell>
                                        <TableCell>{p.created_by?.phone_number}</TableCell>
                                        <TableCell>{new Date(p.created_at).toLocaleString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Box display="flex" justifyContent="center" mt={2}>
                        <Pagination count={totalPages} page={page} onChange={handlePageChange} />
                    </Box>
                </>
            )}
        </Box>
    );
};

export default PurchasesList;
