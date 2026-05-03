import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { ChevronLeft, Loader2, Users, Tag, Calendar } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PersonDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/persons/${id}/photos`)
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" strokeWidth={1.5} />
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-20 text-slate-400">Person not found</div>;
  }

  return (
    <div className="max-w-7xl mx-auto fade-in-up" data-testid="person-detail-page">
      <Link
        to="/persons"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6 transition-colors"
        data-testid="back-to-persons"
      >
        <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
        Back to Persons
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
            Person Album
          </span>
        </div>
        <h1
          className="text-4xl font-bold text-white tracking-tight mb-2"
          style={{ fontFamily: "Outfit" }}
          data-testid="person-name"
        >
          <span className="gradient-text">{data.person.name}</span>
        </h1>
        <p className="text-slate-400 text-lg">
          {data.total_photos} photo{data.total_photos !== 1 ? "s" : ""} · {data.person.face_count} appearance
          {data.person.face_count !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Photos grid */}
      {data.photos.length === 0 ? (
        <div className="text-center py-20 text-slate-400">No photos found</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" data-testid="person-photos">
          {data.photos.map((photo, idx) => (
            <div
              key={photo.image_id}
              data-testid={`person-photo-${idx}`}
              className="image-card group aspect-square fade-in-up"
              style={{ animationDelay: `${idx * 0.03}s` }}
            >
              <img
                src={`${API}/images/${photo.image_id}`}
                alt={photo.event_name || "Photo"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              {photo.event_name && (
                <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/90 backdrop-blur-sm text-[10px] font-medium text-slate-300 border border-white/10">
                    <Tag className="w-2.5 h-2.5" strokeWidth={1.5} />
                    {photo.event_name}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
