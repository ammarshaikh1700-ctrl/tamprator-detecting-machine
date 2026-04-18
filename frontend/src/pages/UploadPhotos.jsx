import { useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Tag,
  FolderPlus,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function UploadPhotos() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);
  const [eventName, setEventName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFilesSelect = (newFiles) => {
    const imageFiles = Array.from(newFiles).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      toast.error("Please select image files");
      return;
    }
    setFiles((prev) => [...prev, ...imageFiles]);
    setUploadResults([]);
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilesSelect(e.dataTransfer.files);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("Please add some photos first");
      return;
    }
    setUploading(true);
    setUploadResults([]);
    const results = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const formData = new FormData();
        formData.append("file", file);
        if (eventName) formData.append("event_name", eventName);

        const response = await axios.post(`${API}/upload-image`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        results.push({
          filename: file.name,
          success: true,
          faces: response.data.faces_detected,
        });
        setUploadResults([...results]);
      } catch (error) {
        results.push({
          filename: file.name,
          success: false,
          error: error.response?.data?.detail || "Upload failed",
        });
        setUploadResults([...results]);
      }
    }

    const totalFaces = results.reduce((sum, r) => sum + (r.faces || 0), 0);
    const successCount = results.filter((r) => r.success).length;
    toast.success(
      `Uploaded ${successCount}/${files.length} photos — detected ${totalFaces} faces`
    );
    setUploading(false);
    setFiles([]);
  };

  return (
    <div className="max-w-6xl mx-auto fade-in-up" data-testid="upload-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Upload className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">
            Photo Library
          </span>
        </div>
        <h1
          className="text-4xl font-bold text-white tracking-tight mb-2"
          style={{ fontFamily: "Outfit" }}
          data-testid="upload-title"
        >
          Add photos to your <span className="gradient-text">library</span>
        </h1>
        <p className="text-slate-400 text-lg">
          Upload your photos and let AI automatically detect and index every face
        </p>
      </div>

      {/* Event name input */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">
          <Tag className="w-3 h-3 inline mr-1" strokeWidth={1.5} />
          Event Name (Optional)
        </label>
        <input
          type="text"
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          placeholder="e.g. Sarah's Wedding, Corporate Gala 2026..."
          data-testid="event-name-input"
          className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
        />
      </div>

      {/* Upload zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        data-testid="multi-upload-zone"
        className={`border-2 border-dashed rounded-2xl bg-slate-900/50 hover:bg-slate-800/50 hover:border-cyan-500/50 transition-all flex flex-col items-center justify-center p-16 cursor-pointer ${
          isDragging ? "drop-zone-active" : "border-slate-700"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFilesSelect(e.target.files)}
          data-testid="multi-file-input"
        />
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 flex items-center justify-center mb-6 border border-white/5">
          <FolderPlus className="w-9 h-9 text-cyan-400" strokeWidth={1.5} />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: "Outfit" }}>
          Drop photos here
        </h3>
        <p className="text-sm text-slate-400 text-center">
          Upload multiple photos at once — drag & drop or click to browse
        </p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="mt-8" data-testid="file-list">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white" style={{ fontFamily: "Outfit" }}>
              {files.length} photo{files.length > 1 ? "s" : ""} selected
            </h3>
            <div className="flex gap-3">
              <button
                onClick={() => setFiles([])}
                disabled={uploading}
                data-testid="clear-files-button"
                className="px-4 py-2 rounded-full text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading}
                data-testid="start-upload-button"
                className="glow-btn bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl hover:shadow-blue-500/30 text-white font-semibold rounded-full px-6 py-2 flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                    Upload & Index
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {files.map((file, idx) => (
              <div
                key={idx}
                data-testid={`file-item-${idx}`}
                className="relative aspect-square rounded-xl overflow-hidden bg-slate-800 border border-white/5 group"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="w-full h-full object-cover"
                />
                {!uploading && (
                  <button
                    onClick={() => removeFile(idx)}
                    className="absolute top-1 right-1 w-7 h-7 rounded-full bg-slate-900/80 hover:bg-red-500 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3 h-3 text-white" strokeWidth={2} />
                  </button>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900 to-transparent p-2">
                  <p className="text-[10px] text-white/80 truncate">
                    {file.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Results */}
      {uploadResults.length > 0 && (
        <div className="mt-8 bg-slate-800/40 border border-white/5 rounded-2xl p-6" data-testid="upload-results">
          <h3 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: "Outfit" }}>
            Upload Results
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {uploadResults.map((result, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-800/50"
              >
                {result.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" strokeWidth={1.5} />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" strokeWidth={1.5} />
                )}
                <span className="text-sm text-slate-300 truncate flex-1">
                  {result.filename}
                </span>
                {result.success ? (
                  <span className="text-xs text-slate-500">
                    {result.faces} face{result.faces !== 1 ? "s" : ""} detected
                  </span>
                ) : (
                  <span className="text-xs text-red-400">{result.error}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
