
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import WorkshopPage from "./pages/WorkshopPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/repositories/workshop"
        element={<WorkshopPage />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

