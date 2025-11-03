import React, { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../hook";
import { fetchStoresReq, setStoresPage } from "../Stories/StoriesSlice";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { Table, TableBody, TableCell, TableContainer, Box, Pagination, TableHead, TableRow, Paper, CircularProgress, Typography, Button, Container, Dialog } from "@mui/material";
import { teal, blueGrey } from '@mui/material/colors';
import CreateStoreForm from "./Stories";

const StoresList: React.FC = () => {
    const dispatch = useAppDispatch();
    const stores = useAppSelector((s: any) => (s.stores ?? {}).storeItems ?? []);
    const loading = useAppSelector((s: any) => (s.stores ?? {}).loading ?? false);
    const page = useAppSelector((s: any) => (s.stores ?? {}).page ?? 1);
    const pageSize = useAppSelector((s: any) => (s.stores ?? {}).pageSize ?? 20);
    const debounceRef = useRef<number | null>(null);
    const count = useAppSelector((s: any) => (s.stores ?? {}).count ?? 0);
    const [query] = useState("");
    const [storeCreate, setStoreCreate] = useState(false);
    const buttonColor = teal[800];
    const fontColor = blueGrey[700];

    useEffect(() => {
        dispatch(fetchStoresReq({ page, page_size: pageSize }));
    }, [dispatch]);

    useEffect(() => {
        // reset to first page on new query
        const targetPage = 1;
        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
        }
        debounceRef.current = window.setTimeout(() => {
            dispatch(setStoresPage(targetPage));
            dispatch(fetchStoresReq({ page: targetPage, page_size: pageSize, search: query.trim() || undefined }));
        }, 400); // 400ms debounce

        return () => {
            if (debounceRef.current) {
                window.clearTimeout(debounceRef.current);
                debounceRef.current = null;
            }
        };
    }, [query, dispatch, pageSize]);

    const totalPages = Math.max(1, Math.ceil(count / pageSize));
    const handlePageChange = (_: any, value: number) => {
        dispatch(setStoresPage(value));
        dispatch(fetchStoresReq({ page: value, page_size: pageSize }));
    };

    if (loading) return <CircularProgress />;
    return (
        <div>
            <Container style={{ display: "flex", flexDirection: "row", marginTop: 15, }}>
                <Typography variant="h6" color={fontColor}>Магазины</Typography>
                <Button variant="contained" style={{
                    width: 103, position: "absolute", left: 1380, top: 78, right: 0,
                    backgroundColor: buttonColor, border: "none", outline: 0, borderRadius: 9
                }}
                    onClick={() => setStoreCreate(true)}>
                    <AddRoundedIcon /> Создать
                </Button>
            </Container>
            <TableContainer component={Paper} sx={{ marginTop: 3, overflow: "hidden" }}>
                <Table style={{ marginLeft: 38 }}>
                    <TableHead>
                        <TableRow><TableCell sx={{ fontSize: 17.3, color: fontColor }}>N</TableCell><TableCell sx={{ fontSize: 17.3, color: fontColor }}>Название</TableCell><TableCell sx={{ fontSize: 17.3, color: fontColor }}>Адрес</TableCell><TableCell sx={{ fontSize: 17.3, color: fontColor }}>Можно покупать</TableCell></TableRow>
                    </TableHead>
                    <TableBody>
                        {stores.map((s: any) => (
                            <TableRow key={s.id}>
                                <TableCell sx={{ fontSize: 17.2, color: fontColor }}>{s.id}</TableCell>
                                <TableCell sx={{ fontSize: 17.3, color: fontColor }}>{s.name}</TableCell>
                                <TableCell sx={{ fontSize: 17.3, color: fontColor }}>{s.address}</TableCell>
                                <TableCell sx={{ fontSize: 17.3, color: fontColor }}>{String(!!s.can_purchase)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Dialog open={storeCreate} onClose={() => setStoreCreate(false)} >
                <Box width={369} height={280} marginTop={3} overflow="hidden">
                    <Container >
                        <CreateStoreForm onClose={() => setStoreCreate(false)} />
                        <Box marginTop={-2} ml={35}>
                            <Button onClick={() => setStoreCreate(false)} sx={{
                                fontSize: 19, color: "black",
                                bgcolor: "white", borderColor: "white", outline: "none"
                            }}>X</Button>
                        </Box>
                    </Container>
                </Box>
            </Dialog>
            <Box display="flex" justifyContent="center" mt={2} >
                <Pagination count={totalPages} page={page} onChange={handlePageChange} />
            </Box>
        </div>
    );
};
export default StoresList;
