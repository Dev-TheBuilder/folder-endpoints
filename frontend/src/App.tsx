
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import WorkshopPage from "./pages/WorkshopPage";
import VersionHistoryPage from "./pages/VersionHistoryPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/repositories/workshop"
        element={<WorkshopPage />}
      />

      <Route
        path="/repositories/workshop/files/event-proposal"
        element={<VersionHistoryPage />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
