import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import AppShell from "./components/AppShell";
import Dashboard from "./pages/Dashboard";
import Training from "./pages/Training";
import Knowledge from "./pages/Knowledge";
import Report from "./pages/Report";
import History from "./pages/History";
import Config from "./pages/Config";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import { useAppStore } from "./store/useAppStore";
import AIChat from "./components/AIChat";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AIChatWrapper() {
  const location = useLocation();
  if (location.pathname === "/login") return null;
  return <AIChat />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/training" element={<Training />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/report" element={<Report />} />
          <Route path="/history" element={<History />} />
          <Route path="/config" element={<Config />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AIChatWrapper />
    </BrowserRouter>
  );
}
