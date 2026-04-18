import { useEffect, useState } from "react";
import axios from "axios";
import { Images, Loader2, Calendar, Tag } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchImages();
  }, [selectedEvent]);

  const fetchImages = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (selectedEvent) params.event_name = selectedEvent;
      const response = await axios.get(`${API}/images`, { params });
      setImages(response.data.images);

      // Extract unique events
      const uniqueEvents = [
        ...new Set(response.data.images.map((img) => img.event_name).filter(Boolean)),
      ];
      if (!selectedEvent) setEvents(uniqueEvents);
    } catch (error) {
      console.error("Failed to fetch images:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto fade-in-up" data-testid="gallery-page">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Images className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
              Photo Library
            </span>
          </div>
          <h1
            className="text-4xl font-bold text-white tracking-tight"
            style={{ fontFamily: "Outfit" }}
            data-testid="gallery-title"
          >
            Your photo <span className="gradient-text">gallery</span>
          </h1>
          <p className="text-slate-400 text-lg mt-2">
            Browse all indexed photos in your library
          </p>
        </div>

        {/* Event filter */}
        {events.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap" data-testid="event-filters">
            <button
              onClick={() => setSelectedEvent("")}
              data-testid="filter-all"
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                !selectedEvent
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              All
            </button>
            {events.map((event) => (
              <button
                key={event}
                onClick={() => setSelectedEvent(event)}
                data-testid={`filter-${event}`}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedEvent === event
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {event}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20" data-testid="loading-state">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" strokeWidth={1.5} />
        </div>
      ) : images.length === 0 ? (
        <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-16 text-center" data-testid="empty-gallery">
          <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mb-5 border border-white/5 mx-auto">
            <Images className="w-8 h-8 text-slate-600" strokeWidth={1} />
          </div>
          <h3
            className="text-xl font-semibold text-white mb-2"
            style={{ fontFamily: "Outfit" }}
          >
            No photos yet
          </h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Start by uploading photos to build your AI-indexed photo library
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" data-testid="images-grid">
          {images.map((image, idx) => (
            <div
              key={image.id}
              data-testid={`gallery-item-${idx}`}
              className="image-card group aspect-square fade-in-up"
              style={{ animationDelay: `${idx * 0.03}s` }}
            >
              <img
                src={`${API}/images/${image.id}`}
                alt={image.event_name || "Photo"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              {image.event_name && (
                <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/90 backdrop-blur-sm text-[10px] font-medium text-slate-300 border border-white/10">
                    <Tag className="w-2.5 h-2.5" strokeWidth={1.5} />
                    {image.event_name}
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
