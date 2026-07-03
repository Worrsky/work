import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import Dashboard from "./pages/Dashboard";
import AgentChat from "./pages/AgentChat";
import Training from "./pages/Training";
import Knowledge from "./pages/Knowledge";
import Report from "./pages/Report";
import History from "./pages/History";
import Config from "./pages/Config";
import StudentManagement from "./pages/StudentManagement";
import AdminManagement from "./pages/AdminManagement";
import Login from "./pages/Login";
import { useAppStore } from "./store/useAppStore";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, user } = useAppStore();
  if (!token) return <Navigate to="/login" replace />;
  if (!user || user.level < 2) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/agent" element={<AgentChat />} />
          <Route path="/training" element={<Training />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/report" element={<Report />} />
          <Route path="/history" element={<History />} />
          <Route path="/config" element={<Config />} />
          <Route path="/admin/students" element={<AdminProtectedRoute><StudentManagement /></AdminProtectedRoute>} />
                  <Route path="/admin/admins" element={<AdminProtectedRoute><AdminManagement /></AdminProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
