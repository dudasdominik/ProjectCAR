import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

import LoginPage from "./pages/LoginPage";
import GaragePage from "./pages/GaragePage";
import DashboardPage from "./pages/DashboardPage";
import TasksPage from "./pages/TaskPage";
import PartsPage from "./pages/PartsPage";
import FinancesPage from "./pages/FinancesPage";
import BuildLogPage from "./pages/BuildLogPage";

import ProjectLayout from "./layouts/ProjectLayout";

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to="/garage" replace />}
      />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>

        <Route path="/garage" element={<GaragePage />} />

        <Route
          path="/projects/:projectId"
          element={<ProjectLayout />}
        >

          <Route
            index
            element={<Navigate to="overview" replace />}
          />

          <Route
            path="overview"
            element={<DashboardPage />}
          />

          <Route
            path="tasks"
            element={<TasksPage />}
          />

          <Route
            path="parts"
            element={<PartsPage />}
          />

          <Route
            path="finances"
            element={<FinancesPage />}
          />

          <Route
            path="build-log"
            element={<BuildLogPage />}
          />

          <Route
            path="*"
            element={<Navigate to="overview" replace />}
          />

        </Route>

      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;