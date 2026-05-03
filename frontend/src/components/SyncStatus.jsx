import { useEffect, useState, useRef } from "react";
import { useWebSocket } from "../hooks/useWebSocket";
import { toast } from "sonner";
import { Activity, Wifi, WifiOff } from "lucide-react";

export default function SyncStatus() {
  const [latestEvent, setLatestEvent] = useState(null);
  const clearTimeoutRef = useRef(null);

  const handleEvent = (event) => {
    setLatestEvent(event);

    if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);
    clearTimeoutRef.current = setTimeout(() => setLatestEvent(null), 5000);

    // Show toasts for important events
    if (event.type === "image:uploaded") {
      const { faces_detected, filename } = event.data;
      if (faces_detected > 0) {
        toast.success(`${filename}: ${faces_detected} face${faces_detected > 1 ? "s" : ""} indexed`);
      }
    } else if (event.type === "clustering:complete") {
      const { clusters_created, faces_clustered } = event.data;
      if (clusters_created > 0) {
        toast.success(`Created ${clusters_created} persons from ${faces_clustered} faces`);
      }
    } else if (event.type === "desktop:scan-progress") {
      // Silent update, shown in UI
    }
  };

  const { connected } = useWebSocket(handleEvent);

  const getEventLabel = (event) => {
    if (!event) return null;
    switch (event.type) {
      case "image:uploaded":
        return { text: "Indexing photo", icon: "📸" };
      case "clustering:started":
        return { text: "Clustering faces", icon: "🔗" };
      case "clustering:complete":
        return { text: "Clustering done", icon: "✓" };
      case "desktop:scan-progress":
        return { text: "Desktop syncing", icon: "💻" };
      case "desktop:scan-complete":
        return { text: "Desktop synced", icon: "✓" };
      default:
        return { text: "Activity", icon: "•" };
    }
  };

  const eventLabel = getEventLabel(latestEvent);

  return (
    <div
      className="px-3 py-2.5 rounded-xl border transition-all duration-300"
      data-testid="sync-status"
      style={{
        background: connected
          ? "rgba(16, 185, 129, 0.08)"
          : "rgba(239, 68, 68, 0.08)",
        borderColor: connected
          ? "rgba(16, 185, 129, 0.2)"
          : "rgba(239, 68, 68, 0.2)",
      }}
    >
      <div className="flex items-center gap-2">
        {connected ? (
          <>
            <div className="relative flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              {eventLabel && (
                <div className="absolute w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-75" />
              )}
            </div>
            <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider flex-1">
              {eventLabel ? eventLabel.text : "Live Sync"}
            </span>
            {!eventLabel && <Wifi className="w-3 h-3 text-emerald-400" strokeWidth={1.5} />}
          </>
        ) : (
          <>
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wider flex-1">
              Reconnecting...
            </span>
            <WifiOff className="w-3 h-3 text-red-400" strokeWidth={1.5} />
          </>
        )}
      </div>
    </div>
  );
}
