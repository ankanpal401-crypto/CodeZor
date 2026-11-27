
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Problems from "./pages/Problems";
import Compiler from "./pages/Compiler";
import Dashboard from "./pages/Dashboard";
import ProblemDetails from "./pages/ProblemDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { ThemeProvider } from "./ThemeContext";
import ThemeToggle from "./components/ThemeToggle";

import "./App.css";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ThemeToggle />

        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/home" element={<Home />} />
          <Route path="/problems" element={<Problems />} />
          <Route path="/problems/:id" element={<ProblemDetails />} />
          <Route path="/compiler" element={<Compiler />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
