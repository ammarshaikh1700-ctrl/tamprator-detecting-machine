import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  return (
    <div className="flex h-screen bg-[#0f172a] overflow-hidden" data-testid="app-layout">
      <Sidebar />
      <main className="flex-1 overflow-y-auto" data-testid="main-content">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
