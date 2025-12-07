import { Route, Routes, Navigate} from 'react-router-dom';
import './App.css';
import CreateEmployeeForm from './component/EmployeesPage';
import LoginForm from './component/LoginPage';
import { CreateStoreForm } from './component/Stories';
import EmployeesList from './component/EmployessList';
import CreateClientForm from './component/ClientsPage';
import ClientsList from './component/ClientsListPage';
import CreatePurchaseForm from './component/PurchasePage';
import PurchasesList from './component/PurchaseListPage';
import AdminPanel from './component/AdminPanel';
import StoreListPage from './component/StoreListPage';
import CreateGameForm from './component/GameCard';
import GameList from './component/GameDetail';
import NotificationHandler from './component/Notification';
import { useAppSelector} from './hook';
import { ProtectedRoute } from './component/Protected';
import { ROLES } from './constants/role';
import StartPage from './component/GamePage';

// const FullPageLoader: React.FC = () => (
//   <Box sx={{
//     width: "100vw",
//     height: "100vh",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center"
//   }}>
//     <CircularProgress />
//   </Box>
// );


const RoleRedirect: React.FC = () => {
  // const initialized = useAppSelector((s: any) => s.auth?.initialized ?? s.Authorzitation?.initialized ?? false);
  const user = useAppSelector((s: any) => s.auth?.user ?? s.Authorzitation?.user ?? null);
  // if (!initialized) {
  //   return <FullPageLoader />; // or <Spinner /> if you have one
  // }

  if (user) return <Navigate to="/" replace />;

  const r = String(user.role).toLowerCase();
  if (r === ROLES.SUPERADMIN) return <Navigate to="/superadmin" replace />;
  if (r === ROLES.STORE_ADMIN) return <Navigate to="/store" replace />;
  if (r === ROLES.SELLER) return <Navigate to="/seller" replace />;

  return <Navigate to="/no-access" replace />;
};

const App: React.FC = () => {
  // const dispatch = useAppDispatch();
  // const access = useAppSelector((s: any) => s.auth?.access ?? s.Authorzitation?.access ?? null);
  // const initialized = useAppSelector((s: any) => s.auth?.initialized ?? s.Authorzitation?.initialized ?? false);
  // const location = useLocation();

  // // On app start: if token exists but not yet validated, request profile once
  // useEffect(() => {
  //   if (access && !initialized) {
  //     dispatch(fetchProfileRequest());
  //   }
  // }, [access, initialized, dispatch]);
  return (
    <>
      <NotificationHandler />
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/startpage" element={
          <ProtectedRoute>
            <StartPage />
          </ProtectedRoute>
        } />
        {/* Superadmin dashboard / home */}
        <Route path="/superadmin" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN]}>
            <AdminPanel />
          </ProtectedRoute>
        } />s
        {/* Store creation - only superadmin */}
        <Route path="/store" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN]}>
            <CreateStoreForm />
          </ProtectedRoute>
        } />
        {/* View stores - superadmin + store_admin (but store_admin should only view own store content) */}
        <Route path="/storeList" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN]}>
            <StoreListPage />
          </ProtectedRoute>
        } />
        {/* Employees: create & list */}
        <Route path="/employes" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN]}>
            <CreateEmployeeForm />
          </ProtectedRoute>
        } />
        <Route path="/employesList" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN]}>
            <EmployeesList />
          </ProtectedRoute>
        } />
        {/* Clients - store_admin and seller (and superadmin optionally) */}
        <Route path="/client" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN, ROLES.SELLER]}>
            <CreateClientForm />
          </ProtectedRoute>
        } />
        <Route path="/clientsLIst" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN, ROLES.SELLER]}>
            <ClientsList />
          </ProtectedRoute>
        } />
        {/* Purchases */}
        <Route path="/purchase" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN, ROLES.SELLER]}>
            <CreatePurchaseForm />
          </ProtectedRoute>
        } />
        <Route path="/purchaseList" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN, ROLES.SELLER]}>
            <PurchasesList />
          </ProtectedRoute>
        } />
        {/* Games */}
        <Route path="/gameaction" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN]}>
            <CreateGameForm />
          </ProtectedRoute>
        } />
        <Route path="/gamedetail" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPERADMIN, ROLES.STORE_ADMIN, ROLES.SELLER]}>
            <GameList />
          </ProtectedRoute>
        } />

        {/* Misc */}
        {/* <Route path="/no-access" element={<NoAccess />} /> */}

        {/* Catch-all: if user logged in, redirect to role home; otherwise login */}
        <Route path="*" element={<RoleRedirect />} />
      </Routes>
    </>
  );
};

export default App;

// // App.tsx (пример)

// export const AppRouter: React.FC = () => {
//   const dispatch = useAppDispatch();
//   // const {access, user } = useAppSelector((s: any) => s.auth ?? s.Authorzitaion ?? {});
//     const {  user, access } = useAppSelector((s: any) => s.Authorzitation ?? s.auth ?? {});


//   useEffect(() => {
//     // если есть токен, но нет user — диспатчим экшен получения current profile
//     if (access && !user) dispatch(fetchProfileRequest());
//   }, [access, user, dispatch]);


//   return (
//     <Routes>
//       <Route path="/" element={<LoginPlaceholder />} />


//       <Route element={<ProtectedRoute><ProtectedLayout /></ProtectedRoute>}>
//         {/* superadmin */}
//         <Route path="/superadmin/clients" element={<ProtectedRoute allowedRoles={["superadmin"]}><AdminPanel /></ProtectedRoute>} />
//         <Route path="/superadmin/games" element={<ProtectedRoute allowedRoles={["superadmin"]}><GamesPlaceholder /></ProtectedRoute>} />
//         <Route path="/superadmin/settings" element={<ProtectedRoute allowedRoles={["superadmin"]}><SettingsPage /></ProtectedRoute>} />


//         {/* storeadmin */}
//         <Route path="/store_admin/clients" element={<ProtectedRoute allowedRoles={["store_admin"]}><ClientsPlaceholder /></ProtectedRoute>} />
//         <Route path="/store_admin/games" element={<ProtectedRoute allowedRoles={["store_admin"]}><GamesPlaceholder /></ProtectedRoute>} />
//         <Route path="/store_admin/settings" element={<ProtectedRoute allowedRoles={["store_admin"]}><SettingsPage /></ProtectedRoute>} />


//         {/* seller example */}
//         <Route path="/seller/clients" element={<ProtectedRoute allowedRoles={["seller"]}><ClientsPlaceholder /></ProtectedRoute>} />


//         {/* fullscreen play */}
//         <Route path="/games/:id/play" element={<GamePlayPlaceholder />} />
//       </Route>


//       <Route path="*" element={<Navigate to="/" replace />} />
//     </Routes>
//   );
// };


// // --- Плейсхолдеры (замените на реальные компоненты) ---
// const LoginPlaceholder = () => <div><LoginForm/></div>;
// const ClientsPlaceholder = () => <div><ClientsList/></div>;
// const GamesPlaceholder = () => <div><GameList/></div>;
// const GamePlayPlaceholder = () => <div><StartPage/></div>;


// export default AppRouter;