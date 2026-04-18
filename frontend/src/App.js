import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import FaceSearch from "./pages/FaceSearch";
import UploadPhotos from "./pages/UploadPhotos";
import Gallery from "./pages/Gallery";
import FolderManagement from "./pages/FolderManagement";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/search" element={<FaceSearch />} />
            <Route path="/upload" element={<UploadPhotos />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/folders" element={<FolderManagement />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "#1e293b",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            color: "#f8fafc",
          },
        }}
      />
    </div>
  );
}

export default App;
