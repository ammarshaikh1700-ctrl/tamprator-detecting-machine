import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import FaceSearch from "./pages/FaceSearch";
import UploadPhotos from "./pages/UploadPhotos";
import Gallery from "./pages/Gallery";
import FolderManagement from "./pages/FolderManagement";
import Persons from "./pages/Persons";
import PersonDetail from "./pages/PersonDetail";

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
            <Route path="/persons" element={<Persons />} />
            <Route path="/persons/:id" element={<PersonDetail />} />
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
