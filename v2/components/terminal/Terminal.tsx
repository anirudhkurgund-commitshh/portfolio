"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Circle } from "lucide-react";
import { runCommand } from "./commands";
import { cn } from "@/lib/utils/cn";

interface HistoryEntry {
  type: "input" | "output";
  lines: string[];
}

const WELCOME: HistoryEntry = {
  type: "output",
  lines: [
    "Welcome to Anirudh's terminal.",
    "Type 'help' to see available commands.",
    "",
  ],
};

export default function Terminal() {
  const [history, setHistory] = useState<HistoryEntry[]>([WELCOME]);
  const [inputValue, setInputValue] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom whenever history changes.
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  function handleSubmit() {
    const cmd = inputValue.trim();
    if (!cmd) return;

    const { lines, shouldClear } = runCommand(cmd);

    if (shouldClear) {
      setHistory([WELCOME]);
      setInputValue("");
      return;
    }

    setHistory((prev) => [
      ...prev,
      { type: "input", lines: [`> ${cmd}`] },
      { type: "output", lines },
    ]);
    setInputValue("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleSubmit();
    }
  }

  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl border"
      style={{
        backgroundColor: "#111315",
        borderColor: "rgba(213,255,0,0.2)",
        fontFamily: "var(--font-mono, ui-monospace, monospace)",
      }}
    >
      {/* Header bar */}
      <div className="flex items-center gap-2 border-b border-neo-chalk/10 px-4 py-3">
        {/* Traffic light dots — CSS circles, not emoji */}
        <span className="h-3 w-3 rounded-full bg-red-500" aria-hidden="true" />
        <span className="h-3 w-3 rounded-full bg-yellow-400" aria-hidden="true" />
        <span className="h-3 w-3 rounded-full bg-green-500" aria-hidden="true" />
        <span className="ml-3 text-xs text-neo-chalk/40 tracking-wide">
          terminal — anirudh@portfolio
        </span>
      </div>

      {/* Output area */}
      <div
        ref={outputRef}
        className="flex flex-col gap-1 overflow-y-auto px-4 py-4"
        style={{ minHeight: "260px", maxHeight: "400px" }}
        aria-live="polite"
        aria-label="Terminal output"
      >
        {history.map((entry, i) => (
          <div key={i} className={cn("text-xs leading-relaxed", entry.type === "input" ? "text-neo-acid" : "text-neo-chalk/70")}>
            {entry.lines.map((line, j) => (
              <div key={j} className="whitespace-pre-wrap break-all">
                {line || "\u00A0"}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Input row */}
      <div className="flex items-center gap-2 border-t border-neo-chalk/10 px-4 py-3">
        <span className="text-xs text-neo-acid" aria-hidden="true">
          &gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-xs text-neo-chalk outline-none placeholder:text-neo-chalk/30"
          placeholder="type a command..."
          aria-label="Terminal input"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
