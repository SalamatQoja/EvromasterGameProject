// // src/pages/SettingsPage.tsx
// import React, { useEffect, useMemo, useState } from "react";
// import { Box, Tabs, Tab, Typography } from "@mui/material";
// import { useAppSelector } from "../hook";
// import StoresPage from "../component/StoreListPage";     // adjust imports to your paths
// import EmployeesPage from "../component/EmployeesPage";

// const SettingsPage: React.FC = () => {
//     // unified selector for auth user role
//     const role = useAppSelector((s: any) => (s.auth ?? s.Authorzitation ?? {}).user?.role);

//     const [tab, setTab] = useState<number>(0);

//     const tabs = useMemo(() => {
//         if ((role ?? "").toString().toLowerCase() === "superadmin") {
//             return [
//                 { id: "stores", label: "Stores", node: <StoresPage /> },
//                 { id: "employees", label: "Employees", node: <EmployeesPage /> }
//             ];
//         }
//         return [{ id: "employees", label: "Employees", node: <EmployeesPage /> }];
//     }, [role]);

//     useEffect(() => {
//         // reset to first tab when role changes
//         setTab(0);
//     }, [role]);

//     return (
//         <Box p={2}>
//             <Typography variant="h5" mb={2}>Settings</Typography>

//             <Tabs value={tab} onChange={(_, v) => setTab(v)}>
//                 {tabs.map(t => <Tab key={t.id} label={t.label} />)}
//             </Tabs>

//             <Box mt={2}>
//                 {tabs.map((t, i) => (
//                     <div key={t.id} style={{ display: tab === i ? "block" : "none" }}>
//                         {tab === i && t.node}
//                     </div>
//                 ))}
//             </Box>
//         </Box>
//     );
// };

// export default SettingsPage;
