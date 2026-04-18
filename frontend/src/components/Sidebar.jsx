import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Upload,
  Images,
  FolderOpen,
  Sparkles,
  Camera,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, testId: "nav-dashboard" },
  { to: "/search", label: "Face Search", icon: Search, testId: "nav-search" },
  { to: "/upload", label: "Upload Photos", icon: Upload, testId: "nav-upload" },
  { to: "/gallery", label: "Gallery", icon: Images, testId: "nav-gallery" },
  { to: "/folders", label: "Folders", icon: FolderOpen, testId: "nav-folders" },
];

export default function Sidebar() {
  return (
    <aside
      className="w-64 bg-[#020617] border-r border-white/5 flex flex-col"
      data-testid="sidebar"
    >
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3" data-testid="logo">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Camera className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight" style={{ fontFamily: "Outfit" }}>
              FaceVault
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">
              AI Photo Search
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1" data-testid="sidebar-navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              data-testid={item.testId}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30 shadow-lg shadow-blue-500/10"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-4 border-t border-white/5">
        <div className="glass rounded-xl p-4" data-testid="pro-banner">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
            <span className="text-xs font-semibold text-white tracking-wide">
              AI POWERED
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Face recognition with 99.38% accuracy
          </p>
        </div>
      </div>
    </aside>
  );
}
