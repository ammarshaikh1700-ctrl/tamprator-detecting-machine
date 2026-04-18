import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Images,
  Users,
  Search,
  Upload,
  TrendingUp,
  Zap,
  Database,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_images: 0,
    total_faces: 0,
    total_persons: 0,
    faiss_index_size: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: "Total Photos",
      value: stats.total_images,
      icon: Images,
      color: "from-blue-500 to-cyan-500",
      testId: "stat-images",
    },
    {
      label: "Faces Detected",
      value: stats.total_faces,
      icon: Users,
      color: "from-purple-500 to-pink-500",
      testId: "stat-faces",
    },
    {
      label: "Unique Persons",
      value: stats.total_persons,
      icon: Sparkles,
      color: "from-cyan-500 to-teal-500",
      testId: "stat-persons",
    },
    {
      label: "Indexed Vectors",
      value: stats.faiss_index_size,
      icon: Database,
      color: "from-orange-500 to-red-500",
      testId: "stat-index",
    },
  ];

  const quickActions = [
    {
      title: "Face Search",
      description: "Upload a photo and find all matching faces",
      icon: Search,
      to: "/search",
      testId: "action-search",
      gradient: "from-blue-600 to-purple-600",
    },
    {
      title: "Upload Photos",
      description: "Add new photos to your library for indexing",
      icon: Upload,
      to: "/upload",
      testId: "action-upload",
      gradient: "from-cyan-600 to-blue-600",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto fade-in-up" data-testid="dashboard-page">
      {/* Hero Section */}
      <div className="relative mb-10 noise-overlay">
        <div className="relative mesh-bg rounded-3xl p-10 overflow-hidden border border-white/5">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-cyan-400 pulse-dot" />
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
                AI Engine Active
              </span>
            </div>
            <h1
              className="text-5xl font-bold tracking-tight mb-3 text-white"
              style={{ fontFamily: "Outfit" }}
              data-testid="dashboard-title"
            >
              Welcome back,{" "}
              <span className="gradient-text">Photographer</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl">
              Find any face across thousands of photos instantly. Your AI-powered
              photography assistant is ready.
            </p>
          </div>

          {/* Decorative element */}
          <div className="absolute top-1/2 right-10 -translate-y-1/2 opacity-20">
            <Zap className="w-40 h-40 text-blue-400" strokeWidth={0.5} />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              data-testid={stat.testId}
              className="group relative bg-slate-800/40 border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div
                className={`inline-flex w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} items-center justify-center mb-4 shadow-lg`}
              >
                <Icon className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
                {stat.label}
              </p>
              <p className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: "Outfit" }}>
                {loading ? (
                  <span className="inline-block h-8 w-20 bg-slate-700/50 rounded animate-pulse" />
                ) : (
                  stat.value.toLocaleString()
                )}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-10">
        <h2
          className="text-2xl font-semibold text-white mb-5 tracking-tight"
          style={{ fontFamily: "Outfit" }}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                data-testid={action.testId}
                className="group relative bg-slate-800/40 border border-white/5 rounded-2xl p-8 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 overflow-hidden"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                />
                <div className="relative flex items-start justify-between">
                  <div>
                    <div
                      className={`inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br ${action.gradient} items-center justify-center mb-5 shadow-lg`}
                    >
                      <Icon className="w-6 h-6 text-white" strokeWidth={1.5} />
                    </div>
                    <h3
                      className="text-xl font-semibold text-white mb-2"
                      style={{ fontFamily: "Outfit" }}
                    >
                      {action.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {action.description}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* How it Works */}
      <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-8" data-testid="how-it-works">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          <h2
            className="text-2xl font-semibold text-white tracking-tight"
            style={{ fontFamily: "Outfit" }}
          >
            How It Works
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: "01", title: "Upload Photos", desc: "Add your photo collection to the system for indexing" },
            { step: "02", title: "AI Detects Faces", desc: "Neural networks detect and encode facial features automatically" },
            { step: "03", title: "Search by Face", desc: "Upload one photo to find all matches across your library" },
          ].map((item) => (
            <div key={item.step} className="relative">
              <span className="text-6xl font-bold text-white/5 absolute -top-4 -left-2" style={{ fontFamily: "Outfit" }}>
                {item.step}
              </span>
              <div className="relative pt-6">
                <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
