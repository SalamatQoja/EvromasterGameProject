import React, { useEffect, useState, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../hook";
import { fetchEmployeesReq, setEmployeesPage } from "../Employee/EmployeeSlice";
import { Table, Button, TextField, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Pagination, Box, CircularProgress, Typography, Container, Dialog } from "@mui/material";
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import "../Css/store.css";
import CreateEmployeeForm from "./EmployeesPage";
import { teal } from '@mui/material/colors';

const EmployeesList: React.FC = () => {
    // const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const items = useAppSelector((s: any) => (s.employees ?? {}).items ?? []);
    const loading = useAppSelector((s: any) => (s.employees ?? {}).loading ?? false);
    const count = useAppSelector((s: any) => (s.employees ?? {}).count ?? 0);
    const page = useAppSelector((s: any) => (s.employees ?? {}).page ?? 1);
    const pageSize = useAppSelector((s: any) => (s.employees ?? {}).pageSize ?? 20);
    const [modal, setModal] = useState(false);
    const [query, setQuery] = useState("");
    const debounceRef = useRef<number | null>(null);
    const buttonColor = teal[800];

    useEffect(() => {
        dispatch(fetchEmployeesReq({ page, page_size: pageSize }));
    }, [dispatch]);

    useEffect(() => {
        // reset to first page on new query
        const targetPage = 1;
        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
        }
        debounceRef.current = window.setTimeout(() => {
            dispatch(setEmployeesPage(targetPage));
            dispatch(fetchEmployeesReq({ page: targetPage, page_size: pageSize, search: query.trim() || undefined }));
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
        dispatch(setEmployeesPage(value));
        dispatch(fetchEmployeesReq({ page: value, page_size: pageSize }));
    };

    // const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    //     setSearchName(event.target.value);
    // };

    const handleChange = () => {
        setModal(true);
    };


    return (
        <>
            {loading && <CircularProgress />}
            {!loading && items.length === 0 && <div>Сотрудников нет</div>}
            {!loading && items.length > 0 && (
                <>
                    <Container style={{ display: "flex", flexDirection: "row", overflow: "hidden" }}>
                        <Container>
                            <Typography variant="h5" mb={-2} marginLeft={-69} className="employe-title">Сотрудники</Typography>
                        </Container>
                        <Container style={{ width: 580, display: "flex", flexDirection: "row" }}>
                            <SearchIcon style={{
                                position: "absolute", top: 83, right: 437, borderRadius: 3, color: "gray", zIndex: 10, width: 30, height: 38, marginTop: -5,
                                backgroundColor: "white"
                            }} />
                            <TextField
                                size="small"
                                placeholder="Поиск сотрудника"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                sx={{ minWidth: 270 }}
                                style={{ marginTop: 18.6, backgroundColor: "white" }}
                            />
                            < Button variant="contained" style={{width: 113,
                                border: 0, outline: 0, padding: 0,
                                borderRadius: 8, position: "absolute", top: 76, height: 40,right: 34,
                                backgroundColor: buttonColor
                            }}
                                onClick={handleChange}>
                                <PersonAddIcon />
                                Создать
                            </Button>
                        </Container>
                    </Container>
                    {/* <Paper style={{ height: 400, width: "95%" }}> */}

                    <TableContainer component={Paper} sx={{ marginTop: 2.5, overflow: "hidden" }}>
                        <Table className="employe-size" sx={{ marginLeft: 4 }}>
                            <TableHead>
                                <TableRow className="employe-inner">
                                    <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p">N</Typography></TableCell>
                                    <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p">Телефон номер</Typography></TableCell>
                                    <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p" >Полный имя</Typography></TableCell>
                                    <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p">Роль</Typography></TableCell>
                                    {/* <TableCell>Магазин</TableCell> */}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.map((e: any) => (
                                    <TableRow key={e.id}>
                                        <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p">{e.id}</Typography></TableCell>
                                        <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p" >{e.phone_number}</Typography></TableCell>
                                        <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p" >{e.full_name ?? "-"}</Typography></TableCell>
                                        <TableCell><Typography sx={{ fontSize: 17.3 }} className="employe-p" >{e.role}</Typography></TableCell>
                                        {/* <TableCell>{e.store ? `${e.store.name} (${e.store.id})` : "-"}</TableCell> */}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                    </TableContainer>
                    <Dialog open={modal} onClose={() => setModal(false)} sx={{overflow: "hidden"}}>
                        <Box width={347} height={500} overflow="hidden">
                            <CreateEmployeeForm onClose={() => setModal(false)} />
                            <Box sx={{ position: "absolute", top: 0, left: 288, border: 0, outline: 0 }}>
                                <Button onClick={() => setModal(false)} sx={{
                                    fontSize: 19, color: "black",
                                    bgcolor: "white", borderColor: "white", outline: "none"
                                }}>X</Button>
                            </Box>
                        </Box>
                    </Dialog>

                    <Box display="flex" justifyContent="center" mt={2}>
                        <Pagination count={totalPages} page={page} onChange={handlePageChange} />
                    </Box>
                </>
            )}
        </ >
    );
};

export default EmployeesList;
