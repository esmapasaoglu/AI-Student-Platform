import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/dashboard";
import AddQuestion from "./pages/AddQuestion";
import MistakeBook from "./pages/MistakeBook";
import ExamTimer from "./pages/ExamTimer";
import Goals from "./pages/Goals";
import Stopwatch from "./pages/Stopwatch";
import Report from "./pages/Report";
import Stats from "./pages/Stats";
import AddExam from "./pages/AddExam";
import Profile from "./pages/Profile";
import Panel from "./pages/Panel";
import StudentDetail from "./pages/StudentDetail";
import ProtectedRoute from "./components/ProtectedRoute";
import { getRole, homeFor } from "./lib/auth";

function App() {
  return (
    <Router>
      <Routes>
        {/* Varsayılan olarak Login sayfasına yönlendir */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Öğrenci sayfaları */}
        <Route element={<ProtectedRoute roles={["STUDENT"]} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/add-question" element={<AddQuestion />} />
          <Route path="/mistake-book" element={<MistakeBook />} />
          <Route path="/exam-timer" element={<ExamTimer />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/stopwatch" element={<Stopwatch />} />
          <Route path="/report" element={<Report />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/exams/new" element={<AddExam />} />
        </Route>

        {/* Veli ve öğretmen paneli */}
        <Route element={<ProtectedRoute roles={["PARENT", "TEACHER"]} />}>
          <Route path="/panel" element={<Panel />} />
          <Route path="/panel/students/:id" element={<StudentDetail />} />
        </Route>

        {/* Herkes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to={homeFor(getRole())} />} />
      </Routes>
    </Router>
  );
}

export default App;
