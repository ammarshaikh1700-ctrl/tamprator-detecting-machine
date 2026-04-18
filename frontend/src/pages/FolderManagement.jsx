import { FolderOpen, Info, Lock, Monitor, Download } from "lucide-react";

export default function FolderManagement() {
  return (
    <div className="max-w-6xl mx-auto fade-in-up" data-testid="folders-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <FolderOpen className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
            Folder Management
          </span>
        </div>
        <h1
          className="text-4xl font-bold text-white tracking-tight mb-2"
          style={{ fontFamily: "Outfit" }}
          data-testid="folders-title"
        >
          Scan local <span className="gradient-text">folders</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          Connect your computer's photo folders for automatic face indexing
        </p>
      </div>

      {/* Desktop App Notice */}
      <div
        className="bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-8 mb-8 noise-overlay"
        data-testid="desktop-app-notice"
      >
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
            <Monitor className="w-6 h-6 text-white" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
                Coming Soon
              </span>
            </div>
            <h2
              className="text-2xl font-semibold text-white tracking-tight mb-3"
              style={{ fontFamily: "Outfit" }}
            >
              FaceVault Desktop Companion
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed mb-5">
              Browsers can't access your local file system for security reasons.
              Our desktop companion app will give you full folder access,
              automatic background indexing, and real-time synchronization with
              the web app.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {[
                {
                  icon: Lock,
                  title: "Permission-based",
                  desc: "Explicit folder access approval",
                },
                {
                  icon: FolderOpen,
                  title: "Recursive scanning",
                  desc: "Scan nested & event folders",
                },
                {
                  icon: Download,
                  title: "Auto-indexing",
                  desc: "Background watcher for new photos",
                },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="bg-slate-800/40 rounded-xl p-4 border border-white/5"
                  >
                    <Icon className="w-5 h-5 text-cyan-400 mb-2" strokeWidth={1.5} />
                    <h4 className="text-sm font-semibold text-white mb-1" style={{ fontFamily: "Outfit" }}>
                      {feature.title}
                    </h4>
                    <p className="text-xs text-slate-400">{feature.desc}</p>
                  </div>
                );
              })}
            </div>

            <button
              className="glow-btn bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-full px-6 py-2.5 border border-white/10 transition-all opacity-60 cursor-not-allowed"
              disabled
              data-testid="download-desktop-btn"
            >
              Desktop app coming soon
            </button>
          </div>
        </div>
      </div>

      {/* Web Upload Info */}
      <div
        className="bg-slate-800/40 border border-white/5 rounded-2xl p-8"
        data-testid="web-upload-info"
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 flex-shrink-0">
            <Info className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          </div>
          <div>
            <h3
              className="text-lg font-semibold text-white tracking-tight mb-2"
              style={{ fontFamily: "Outfit" }}
            >
              Use Web Upload for now
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              You can upload photos directly through the web interface. Use the{" "}
              <a
                href="/upload"
                className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
              >
                Upload Photos
              </a>{" "}
              page to add your photo collection. The AI will automatically detect
              and index every face.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
