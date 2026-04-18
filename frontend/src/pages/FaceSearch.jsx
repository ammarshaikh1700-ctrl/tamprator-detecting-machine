import { useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Upload,
  X,
  Search,
  Sparkles,
  ImageIcon,
  Loader2,
  Users,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function FaceSearch() {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
    setResults(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleSearch = async () => {
    if (!file) {
      toast.error("Please upload a photo first");
      return;
    }
    setScanning(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("k", "50");
      formData.append("threshold", "0.4");

      const response = await axios.post(`${API}/search-face`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResults(response.data);
      if (response.data.total_matches === 0) {
        toast.info("No matching faces found in your library");
      } else {
        toast.success(`Found ${response.data.total_matches} matching photos!`);
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error(error.response?.data?.detail || "Search failed");
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResults(null);
  };

  return (
    <div className="max-w-7xl mx-auto fade-in-up" data-testid="face-search-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Search className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
            AI Face Recognition
          </span>
        </div>
        <h1
          className="text-4xl font-bold text-white tracking-tight mb-2"
          style={{ fontFamily: "Outfit" }}
          data-testid="search-title"
        >
          Find <span className="gradient-text">anyone</span> in your photos
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          Upload a photo of any person and our AI will instantly find all
          matching photos from your library.
        </p>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Upload zone */}
        <div className="lg:col-span-2">
          <div className="sticky top-4">
            {!preview ? (
              <div
                data-testid="upload-zone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl bg-slate-900/50 hover:bg-slate-800/50 hover:border-cyan-500/50 transition-all flex flex-col items-center justify-center p-12 cursor-pointer aspect-square ${
                  isDragging
                    ? "drop-zone-active"
                    : "border-slate-700"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                  data-testid="file-input"
                />
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 flex items-center justify-center mb-5 border border-white/5">
                  <Upload className="w-7 h-7 text-cyan-400" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
                  Drop a face photo here
                </h3>
                <p className="text-sm text-slate-400 text-center leading-relaxed">
                  or click to browse from your computer
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
                  <ImageIcon className="w-3 h-3" />
                  JPG, PNG, BMP up to 10MB
                </div>
              </div>
            ) : (
              <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-square bg-slate-900" data-testid="preview-container">
                <img
                  src={preview}
                  alt="Face preview"
                  className="w-full h-full object-cover"
                  data-testid="face-preview"
                />
                {scanning && (
                  <>
                    <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" />
                    <div className="ai-scan-beam" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-3">
                        <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" strokeWidth={1.5} />
                      </div>
                      <p className="text-white font-semibold text-lg" style={{ fontFamily: "Outfit" }}>
                        Analyzing face...
                      </p>
                      <p className="text-slate-400 text-sm mt-1">
                        AI is scanning through your library
                      </p>
                    </div>
                  </>
                )}
                {!scanning && (
                  <button
                    onClick={handleReset}
                    data-testid="reset-button"
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-red-500/80 backdrop-blur-sm flex items-center justify-center transition-colors border border-white/10"
                  >
                    <X className="w-4 h-4 text-white" strokeWidth={2} />
                  </button>
                )}
              </div>
            )}

            {file && !scanning && (
              <button
                onClick={handleSearch}
                data-testid="search-button"
                className="glow-btn mt-4 w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl hover:shadow-blue-500/30 text-white font-semibold rounded-2xl px-6 py-4 flex items-center justify-center gap-2 transition-all duration-300"
              >
                <Sparkles className="w-5 h-5" strokeWidth={1.5} />
                Start AI Search
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {!results ? (
            <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-10 h-full min-h-[400px] flex flex-col items-center justify-center text-center" data-testid="empty-results">
              <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mb-5 border border-white/5">
                <Users className="w-8 h-8 text-slate-600" strokeWidth={1} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
                No search yet
              </h3>
              <p className="text-sm text-slate-400 max-w-sm">
                Upload a photo of a person to find all their appearances in your
                photo library
              </p>
            </div>
          ) : results.total_matches === 0 ? (
            <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-10 h-full min-h-[400px] flex flex-col items-center justify-center text-center" data-testid="no-matches">
              <div className="w-20 h-20 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-5 border border-amber-500/20">
                <Search className="w-8 h-8 text-amber-400" strokeWidth={1} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
                No matches found
              </h3>
              <p className="text-sm text-slate-400 max-w-sm">
                This person wasn't found in your library. Try uploading more
                photos to expand your database.
              </p>
            </div>
          ) : (
            <div data-testid="search-results">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2
                    className="text-2xl font-semibold text-white tracking-tight"
                    style={{ fontFamily: "Outfit" }}
                  >
                    {results.total_matches} matches found
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Search completed in {results.search_time_ms.toFixed(0)}ms
                  </p>
                </div>
                <div className="px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
                    Match
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {results.matches.map((match, idx) => (
                  <div
                    key={match.face_id}
                    data-testid={`match-result-${idx}`}
                    className="image-card group fade-in-up"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="aspect-[4/5] relative">
                      <img
                        src={`${API}/images/${match.image_id}`}
                        alt={`Match ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm border border-white/10">
                        <span className="text-[10px] font-semibold text-cyan-400">
                          {(match.similarity_score * 100).toFixed(0)}%
                        </span>
                      </div>
                      {match.event_name && (
                        <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="inline-block px-2 py-1 rounded-md bg-slate-900/90 backdrop-blur-sm text-[10px] font-medium text-slate-300 border border-white/10">
                            {match.event_name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
