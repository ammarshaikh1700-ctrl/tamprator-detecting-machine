import { useState, useEffect } from "react";
import axios from "axios";
import {
  FolderOpen,
  Info,
  Lock,
  Monitor,
  Download,
  Terminal,
  Cloud,
  Zap,
  CheckCircle2,
  Copy,
  Play,
} from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function FolderManagement() {
  const [activeTab, setActiveTab] = useState("about");
  const [stats, setStats] = useState({ total_images: 0, total_faces: 0 });

  useEffect(() => {
    axios.get(`${API}/stats`).then(r => setStats(r.data)).catch(() => {});
  }, []);

  const copyCommand = (cmd) => {
    navigator.clipboard.writeText(cmd);
    toast.success("Copied to clipboard");
  };

  const platforms = [
    {
      name: "macOS",
      icon: "🍎",
      command: "yarn build:mac",
      output: "FaceVault-Desktop-1.0.0.dmg",
    },
    {
      name: "Windows",
      icon: "🪟",
      command: "yarn build:win",
      output: "FaceVault-Desktop-Setup-1.0.0.exe",
    },
    {
      name: "Linux",
      icon: "🐧",
      command: "yarn build:linux",
      output: "FaceVault-Desktop-1.0.0.AppImage",
    },
  ];

  const features = [
    {
      icon: Lock,
      title: "Permission-based",
      desc: "Explicit folder access approval via native dialog",
    },
    {
      icon: FolderOpen,
      title: "Recursive scanning",
      desc: "Scans nested folders, RAW, edited, and event folders",
    },
    {
      icon: Zap,
      title: "Auto-indexing",
      desc: "Background watcher detects new photos in real-time",
    },
    {
      icon: Cloud,
      title: "Cloud sync",
      desc: "Automatically syncs face index with web platform",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto fade-in-up" data-testid="folders-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Monitor className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
            Desktop Companion
          </span>
        </div>
        <h1
          className="text-4xl font-bold text-white tracking-tight mb-2"
          style={{ fontFamily: "Outfit" }}
          data-testid="folders-title"
        >
          FaceVault <span className="gradient-text">Desktop App</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          Scan local folders, auto-index new photos, and sync with your cloud library
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 mb-6 border-b border-white/5">
        {[
          { id: "about", label: "Overview" },
          { id: "install", label: "Installation" },
          { id: "build", label: "Build from source" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            data-testid={`tab-${tab.id}`}
            className={`px-5 py-3 text-sm font-medium transition-all relative ${
              activeTab === tab.id
                ? "text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500" />
            )}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "about" && (
        <div className="space-y-6" data-testid="about-tab">
          {/* Hero */}
          <div
            className="bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-8 noise-overlay"
          >
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
                <Monitor className="w-6 h-6 text-white" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
                    Ready to install
                  </span>
                </div>
                <h2
                  className="text-2xl font-semibold text-white tracking-tight mb-3"
                  style={{ fontFamily: "Outfit" }}
                >
                  Browsers can't access local files — the Desktop App can
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Web browsers have security restrictions that prevent them from
                  scanning your local file system. Our Electron-based Desktop
                  Companion gives you full folder access, real-time file watching,
                  and seamless synchronization with the web app — all while
                  respecting your privacy with explicit permission dialogs.
                </p>
              </div>
            </div>
          </div>

          {/* Features grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  data-testid={`feature-${feature.title.toLowerCase()}`}
                  className="bg-slate-800/40 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
                  </div>
                  <h4 className="text-sm font-semibold text-white mb-1" style={{ fontFamily: "Outfit" }}>
                    {feature.title}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Architecture diagram */}
          <div className="bg-slate-800/40 rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: "Outfit" }}>
              How it works
            </h3>
            <div className="space-y-3">
              {[
                { step: "1", title: "Grant permission", desc: "Select a folder via native OS dialog" },
                { step: "2", title: "Recursive scan", desc: "Desktop app finds all images in folder and subfolders" },
                { step: "3", title: "Upload to backend", desc: "Images sent to cloud API for face detection" },
                { step: "4", title: "AI processing", desc: "Backend detects faces, generates 128-dim embeddings" },
                { step: "5", title: "Index in FAISS", desc: "Embeddings stored for sub-100ms similarity search" },
                { step: "6", title: "Background watch", desc: "Chokidar monitors folder for new files 24/7" },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-0.5">{item.title}</h4>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Installation Tab */}
      {activeTab === "install" && (
        <div className="space-y-6" data-testid="install-tab">
          <div className="bg-slate-800/40 rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
              Download installer
            </h3>
            <p className="text-sm text-slate-400 mb-5">
              Choose your operating system to build the installer from source.
              Pre-built binaries will be available soon.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {platforms.map((platform) => (
                <div
                  key={platform.name}
                  data-testid={`platform-${platform.name.toLowerCase()}`}
                  className="bg-slate-900/50 rounded-xl p-5 border border-white/5 text-center"
                >
                  <div className="text-4xl mb-3">{platform.icon}</div>
                  <h4 className="text-base font-semibold text-white mb-1" style={{ fontFamily: "Outfit" }}>
                    {platform.name}
                  </h4>
                  <p className="text-xs text-slate-500 mb-3 font-mono">{platform.output}</p>
                  <button
                    onClick={() => copyCommand(platform.command)}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
                  >
                    Copy build command
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick install steps */}
          <div className="bg-slate-800/40 rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: "Outfit" }}>
              Quick install (Development mode)
            </h3>
            <div className="space-y-4">
              {[
                { title: "Navigate to desktop folder", code: "cd /app/desktop" },
                { title: "Install dependencies", code: "yarn install" },
                { title: "Run the app", code: "yarn start" },
              ].map((step, idx) => (
                <div key={idx}>
                  <p className="text-xs text-slate-400 mb-2 font-medium">
                    {idx + 1}. {step.title}
                  </p>
                  <div className="flex items-center gap-2 bg-slate-900 rounded-lg p-3 border border-white/5">
                    <Terminal className="w-4 h-4 text-cyan-400 flex-shrink-0" strokeWidth={1.5} />
                    <code className="text-xs text-cyan-300 font-mono flex-1">{step.code}</code>
                    <button
                      onClick={() => copyCommand(step.code)}
                      className="text-slate-500 hover:text-white p-1"
                    >
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-400 flex-shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-semibold text-emerald-400 mb-1">Backend auto-connected</p>
              <p className="text-xs text-slate-300">
                The desktop app will automatically connect to: <code className="text-emerald-300 font-mono">{BACKEND_URL}</code>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Build Tab */}
      {activeTab === "build" && (
        <div className="space-y-6" data-testid="build-tab">
          <div className="bg-slate-800/40 rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
              Build distributable installer
            </h3>
            <p className="text-sm text-slate-400 mb-5">
              Build native installers for macOS (.dmg), Windows (.exe), or Linux (.AppImage).
            </p>

            <div className="space-y-4">
              {platforms.map((platform) => (
                <div
                  key={platform.name}
                  className="bg-slate-900/50 rounded-xl p-4 border border-white/5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{platform.icon}</span>
                      <h4 className="text-sm font-semibold text-white" style={{ fontFamily: "Outfit" }}>
                        {platform.name}
                      </h4>
                    </div>
                    <code className="text-xs text-slate-500 font-mono">{platform.output}</code>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 rounded-lg p-3 border border-white/5">
                    <Terminal className="w-4 h-4 text-cyan-400 flex-shrink-0" strokeWidth={1.5} />
                    <code className="text-xs text-cyan-300 font-mono flex-1">{platform.command}</code>
                    <button
                      onClick={() => copyCommand(platform.command)}
                      className="text-slate-500 hover:text-white p-1"
                    >
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 text-xs text-slate-500">
              Built installers will be placed in <code className="text-slate-400 font-mono">/app/desktop/dist/</code>
            </div>
          </div>

          {/* Source code location */}
          <div className="bg-slate-800/40 rounded-2xl p-6 border border-white/5">
            <h3 className="text-lg font-semibold text-white mb-3" style={{ fontFamily: "Outfit" }}>
              Source code structure
            </h3>
            <div className="font-mono text-xs space-y-1 text-slate-400">
              <div>📁 /app/desktop/</div>
              <div className="pl-5">📄 package.json <span className="text-slate-600"># Electron + electron-builder config</span></div>
              <div className="pl-5">📄 main.js <span className="text-slate-600"># Main process - IPC handlers</span></div>
              <div className="pl-5">📄 preload.js <span className="text-slate-600"># Secure context bridge</span></div>
              <div className="pl-5">📄 scanner.js <span className="text-slate-600"># Chokidar watcher + upload logic</span></div>
              <div className="pl-5">📁 renderer/</div>
              <div className="pl-10">📄 index.html <span className="text-slate-600"># UI markup</span></div>
              <div className="pl-10">📄 styles.css <span className="text-slate-600"># Dark mode styles</span></div>
              <div className="pl-10">📄 renderer.js <span className="text-slate-600"># UI interactions</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
