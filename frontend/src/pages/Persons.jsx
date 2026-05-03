import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Users,
  Loader2,
  Sparkles,
  Edit2,
  Check,
  X,
  Images,
  ArrowRight,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Persons() {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clustering, setClustering] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    fetchPersons();
  }, []);

  const fetchPersons = async () => {
    try {
      const response = await axios.get(`${API}/persons`);
      setPersons(response.data.persons);
    } catch (error) {
      console.error("Failed to fetch persons:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCluster = async () => {
    setClustering(true);
    try {
      const response = await axios.post(`${API}/cluster-faces`);
      toast.success(response.data.message);
      await fetchPersons();
    } catch (error) {
      toast.error("Clustering failed");
    } finally {
      setClustering(false);
    }
  };

  const startEdit = (person) => {
    setEditingId(person.id);
    setEditName(person.name);
  };

  const saveEdit = async (personId) => {
    try {
      const formData = new FormData();
      formData.append("name", editName);
      await axios.patch(`${API}/persons/${personId}`, formData);
      toast.success("Name updated");
      setEditingId(null);
      await fetchPersons();
    } catch {
      toast.error("Failed to update name");
    }
  };

  return (
    <div className="max-w-7xl mx-auto fade-in-up" data-testid="persons-page">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
              AI Face Clustering
            </span>
          </div>
          <h1
            className="text-4xl font-bold text-white tracking-tight mb-2"
            style={{ fontFamily: "Outfit" }}
            data-testid="persons-title"
          >
            Auto-detected <span className="gradient-text">persons</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl">
            AI automatically groups similar faces using DBSCAN clustering
          </p>
        </div>

        <button
          onClick={handleCluster}
          disabled={clustering}
          data-testid="cluster-button"
          className="glow-btn bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl hover:shadow-blue-500/30 text-white font-semibold rounded-full px-6 py-3 flex items-center gap-2 transition-all disabled:opacity-50"
        >
          {clustering ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Clustering...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" strokeWidth={1.5} />
              Re-cluster Faces
            </>
          )}
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20" data-testid="loading">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" strokeWidth={1.5} />
        </div>
      ) : persons.length === 0 ? (
        <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-16 text-center" data-testid="empty-persons">
          <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mb-5 border border-white/5 mx-auto">
            <Users className="w-8 h-8 text-slate-600" strokeWidth={1} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
            No persons detected yet
          </h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
            Upload photos first, then click "Re-cluster Faces" to auto-group similar faces into persons
          </p>
          <button
            onClick={handleCluster}
            disabled={clustering}
            className="glow-btn bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-full px-6 py-3 inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.5} />
            Start AI Clustering
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5" data-testid="persons-grid">
          {persons.map((person, idx) => (
            <Link
              key={person.id}
              to={`/persons/${person.id}`}
              data-testid={`person-card-${idx}`}
              className="group relative bg-slate-800/40 border border-white/5 rounded-2xl overflow-hidden hover:border-cyan-500/30 transition-all fade-in-up"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="aspect-square relative overflow-hidden bg-slate-900">
                {person.sample_image_id ? (
                  <img
                    src={`${API}/images/${person.sample_image_id}`}
                    alt={person.name}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Users className="w-12 h-12 text-slate-700" strokeWidth={1} />
                  </div>
                )}
                <div className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm border border-white/10 flex items-center gap-1">
                  <Images className="w-3 h-3 text-cyan-400" strokeWidth={2} />
                  <span className="text-[11px] font-semibold text-white">
                    {person.face_count}
                  </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80" />
              </div>

              <div className="p-4">
                {editingId === person.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onClick={(e) => e.preventDefault()}
                      className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-sm text-white outline-none focus:border-cyan-500/50"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        saveEdit(person.id);
                      }}
                      className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                    >
                      <Check className="w-3 h-3" strokeWidth={2} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setEditingId(null);
                      }}
                      className="p-1.5 rounded-lg bg-slate-700 text-slate-400 hover:bg-slate-600"
                    >
                      <X className="w-3 h-3" strokeWidth={2} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate" style={{ fontFamily: "Outfit" }}>
                        {person.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {person.face_count} appearance{person.face_count !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        startEdit(person);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit2 className="w-3 h-3" strokeWidth={2} />
                    </button>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
