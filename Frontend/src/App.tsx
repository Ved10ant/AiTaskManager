import LoginPage from "./pages/LoginPage"
import DashboardPage from "./pages/DashboardPage"
import TaskPage from "./pages/TasksPage"
import { useAuth } from "./features/auth/hooks/useAuth"
import ProtectedRoute from "./components/shared/ProtectedRoutes"
import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import RegisterPage from "./pages/RegisterPage";
import AppShell from "./components/layout/AppShell"
import RequestPage from "./pages/RequestPage"
import AllocatedTask from "./pages/AllocatedTask"
import Setting from "./pages/Setting"
import TeamMemberList from "./pages/TeamMemberList"
import { SocketProvider } from "./context/SocketProvider"

function AppRoutes() {
  const { refreshProfile, logout } = useAuth();
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      refreshProfile().catch(() => {
        logout();
      });
    }
  }, [refreshProfile, logout]);
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tasks" element={<TaskPage />} />
        <Route path="/members" element={<TeamMemberList />} />
        <Route path="/requests" element={<RequestPage />} />
        <Route path="/allocate" element={<AllocatedTask />} />
        <Route path="/settings" element={<Setting />} />
      </Route>
      <Route path="*" element={<NavigateToFallback />} />

    </Routes>
  )
}
function NavigateToFallback() {
  const token = localStorage.getItem("token");
  return <>{token ? <Navigate to="/dashboard" /> : <Navigate to="/register" />}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </BrowserRouter>
  );
}