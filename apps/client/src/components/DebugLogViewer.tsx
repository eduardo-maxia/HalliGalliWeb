// ─── Debug Log Viewer ─────────────────────────────────────────
// Full-screen modal showing timestamped game events.
// Only available in dev environment.

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { X, Trash2, ChevronDown, ChevronRight, Download } from "lucide-react";
import { gameLog, type GameLogEntry } from "../game/debugLog";

type DebugLogViewerProps = {
  onClose: () => void;
};

const LEVEL_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  info:  { bg: "bg-blue-500/10",   text: "text-blue-400",   label: "INFO" },
  warn:  { bg: "bg-amber-500/10",  text: "text-amber-400",  label: "WARN" },
  error: { bg: "bg-red-500/10",    text: "text-red-400",    label: "ERR" },
  debug: { bg: "bg-surface-600/30", text: "text-surface-400", label: "DBG" },
};

function LogEntry({ entry }: { entry: GameLogEntry }) {
  const [expanded, setExpanded] = useState(false);
  const style = LEVEL_STYLES[entry.level] ?? LEVEL_STYLES.info;

  return (
    <div
      className={`px-3 py-2 border-b border-surface-700/50 ${style.bg} hover:brightness-110 transition-colors`}
    >
      {/* Main row */}
      <div
        className="flex items-start gap-2 cursor-pointer select-none"
        onClick={() => entry.data && setExpanded(!expanded)}
      >
        {/* Expand icon */}
        <div className="flex-none w-4 pt-0.5 text-surface-500">
          {entry.data ? (
            expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : (
            <span className="w-3.5 inline-block" />
          )}
        </div>

        {/* Timestamp */}
        <span className="flex-none text-[11px] font-mono text-surface-400 w-16 text-right tabular-nums pt-0.5">
          +{(entry.relativeMs / 1000).toFixed(2)}s
        </span>

        {/* Level badge */}
        <span className={`flex-none text-[10px] font-bold px-1.5 py-0.5 rounded ${style.text} ${style.bg} border border-current/20 uppercase tracking-wider`}>
          {style.label}
        </span>

        {/* Event type */}
        <span className="flex-none text-xs font-bold text-text-main min-w-[100px]">
          {entry.event}
        </span>

        {/* Player */}
        {entry.playerName && (
          <span className="flex-none text-xs text-primary-400 font-semibold">
            [{entry.playerName}]
          </span>
        )}

        {/* Detail */}
        <span className="text-xs text-text-muted flex-1 break-all leading-relaxed">
          {entry.detail}
        </span>
      </div>

      {/* Expanded data */}
      {expanded && entry.data && (
        <pre className="mt-2 ml-6 p-3 rounded-lg bg-surface-800/80 border border-surface-600/50 text-[11px] font-mono text-surface-300 overflow-x-auto max-h-60 whitespace-pre-wrap">
          {JSON.stringify(entry.data, null, 2)}
        </pre>
      )}
    </div>
  );
}

export function DebugLogViewer({ onClose }: DebugLogViewerProps) {
  const [filter, setFilter] = useState<string>("all");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Subscribe to log changes reactively
  const entries = useSyncExternalStore(
    (cb) => gameLog.subscribe(cb),
    () => gameLog.getEntries()
  );

  // Auto-scroll to bottom when new entries arrive
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries.length, autoScroll]);

  const filteredEntries =
    filter === "all"
      ? entries
      : entries.filter((e) => e.level === filter || e.event === filter);

  const handleExport = () => {
    const text = JSON.stringify(entries, null, 2);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `game-debug-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Event type counts for filter tabs
  const eventCounts: Record<string, number> = {};
  for (const e of entries) {
    eventCounts[e.event] = (eventCounts[e.event] ?? 0) + 1;
  }

  const uniqueEvents = Object.keys(eventCounts).sort();

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-surface-900/98 backdrop-blur-md">
      {/* Header */}
      <div className="flex-none flex items-center justify-between px-4 py-3 border-b border-surface-700 bg-surface-800/80">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-text-main">🐛 Debug Log</h2>
          <span className="text-xs text-surface-400 font-mono">
            {entries.length} evento(s)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`text-xs px-2 py-1 rounded cursor-pointer transition-colors ${
              autoScroll
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "bg-surface-700 text-surface-400 border border-surface-600"
            }`}
          >
            {autoScroll ? "Auto-scroll ON" : "Auto-scroll OFF"}
          </button>
          <button
            onClick={handleExport}
            className="text-xs px-2 py-1 rounded bg-surface-700 text-surface-300 border border-surface-600 cursor-pointer hover:bg-surface-600 transition-colors flex items-center gap-1"
          >
            <Download size={12} /> Export
          </button>
          <button
            onClick={() => gameLog.clear()}
            className="text-xs px-2 py-1 rounded bg-red-500/15 text-red-400 border border-red-500/30 cursor-pointer hover:bg-red-500/25 transition-colors flex items-center gap-1"
          >
            <Trash2 size={12} /> Limpar
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-700 hover:bg-surface-600 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X size={16} className="text-surface-300" />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex-none flex items-center gap-1 px-4 py-2 border-b border-surface-700/50 overflow-x-auto">
        <button
          onClick={() => setFilter("all")}
          className={`text-[11px] px-2 py-1 rounded-full cursor-pointer transition-colors font-semibold ${
            filter === "all"
              ? "bg-primary-500/20 text-primary-400 border border-primary-500/30"
              : "text-surface-400 hover:text-surface-300"
          }`}
        >
          Todos ({entries.length})
        </button>
        {uniqueEvents.map((evt) => (
          <button
            key={evt}
            onClick={() => setFilter(filter === evt ? "all" : evt)}
            className={`text-[11px] px-2 py-1 rounded-full cursor-pointer transition-colors font-semibold whitespace-nowrap ${
              filter === evt
                ? "bg-primary-500/20 text-primary-400 border border-primary-500/30"
                : "text-surface-400 hover:text-surface-300"
            }`}
          >
            {evt} ({eventCounts[evt]})
          </button>
        ))}
      </div>

      {/* Log entries */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden"
        onScroll={(e) => {
          const el = e.currentTarget;
          const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
          setAutoScroll(isAtBottom);
        }}
      >
        {filteredEntries.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-surface-500 text-sm">
            Nenhum evento registrado ainda.
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <LogEntry key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  );
}
