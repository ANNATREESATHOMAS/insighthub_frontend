import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Feed from "./pages/Feed";
import Upload from "./pages/Upload";
import VideoDetail from "./pages/VideoDetail";
import { useEffect, useState } from "react";
import LoginPage from "./pages/login";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("insighthubUser");
    if (stored) {
      try {
        setCurrentUser(JSON.parse(stored));
      } catch {
        // ignore invalid data
      }
    }
  }, []);

  return (
    <BrowserRouter>
      <Navbar currentUser={currentUser} setCurrentUser={setCurrentUser} />
      <div className="pt-20 px-4 bg-slate-950 min-h-screen text-white">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/upload" element={<Upload currentUser={currentUser} />}/>
          <Route path="/video/:id" element={<VideoDetail currentUser={currentUser} />} />
          <Route path="/login" element={<LoginPage setCurrentUser={setCurrentUser} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
