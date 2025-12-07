"use client";
import React, { useEffect } from "react";
import { useTypingEffect } from "@/hooks/use-typing-effect";

interface MessageProps {
  text: string;
  sender: "system" | "user";
  timestamp: string;
  isLatest?: boolean;
  onTypingComplete?: () => void;
}
export function Message({
  text,
  sender,
  timestamp,
  isLatest = false,
  onTypingComplete,
}: MessageProps) {
  // Only animate if it's the latest message, otherwise show full text immediately
  const { displayedText, isComplete } = useTypingEffect(
    text,
    20,
    // speed
    sender === "system" ? 300 : 0 // delay for system messages
  );
  // Notify parent when typing is done
  useEffect(() => {
    if (!isLatest) return;
    if (!isComplete) return;
    if (!onTypingComplete) return;

    onTypingComplete();
  }, [isComplete, isLatest, onTypingComplete]);
  const content = isLatest ? displayedText : text;
  const showCursor = isLatest && !isComplete;
  return (
    <div
      className={`flex flex-col mb-6 ${
        sender === "user" ? "items-end" : "items-start"
      }`}
    >
      <div className="flex items-center space-x-3 mb-1 opacity-70">
        <span className="text-xs text-[#4a4a4a] font-mono tracking-wider">
          [{timestamp}]
        </span>
        <span
          className={`text-xs font-bold uppercase tracking-widest ${
            sender === "system" ? "text-[#00ff41]" : "text-[#00ffff]"
          }`}
        >
          {sender === "system" ? "NEXUS_OS" : "YOU"}
        </span>
      </div>

      <div
        className={`max-w-[85%] font-mono text-sm md:text-base leading-relaxed relative group`}
      >
        {sender === "system" && (
          <span className="absolute -left-6 top-0 text-[#00ff41] font-bold select-none">
            {">"}
          </span>
        )}

        <div
          className={`
          ${
            sender === "system"
              ? "text-[#00ff41] text-glow"
              : "text-[#00ffff] text-glow-cyan text-right"
          }
        `}
        >
          {content}
          {showCursor && (
            <span className="inline-block w-2.5 h-4 bg-[#00ff41] ml-1 align-middle cursor-blink" />
          )}
        </div>
      </div>
    </div>
  );
}
