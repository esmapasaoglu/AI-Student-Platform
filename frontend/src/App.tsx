import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/dashboard";
import AddQuestion from "./pages/AddQuestion";
import MistakeBook from "./pages/MistakeBook";

function App() {
  return (
    <Router>
      <Routes>
        {/* Varsayılan olarak Login sayfasına yönlendir */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Sayfalarımız */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/add-question" element={<AddQuestion />} />
        <Route path="/mistake-book" element={<MistakeBook />} />
        <Route path="/mistake-book" element={<MistakeBook />} />
      </Routes>
    </Router>
  );
}


export default App;