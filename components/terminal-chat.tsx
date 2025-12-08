"use client";
import React, { useEffect, useState, useRef } from "react";
import { Message } from "./message";
import { CommandPalette } from "./command-palette";
import { ScanlineEffect } from "./scanline-effect";
import { Terminal, Wifi, Battery, Cpu, WifiOff } from "lucide-react";

type MessageType = {
  id: string;
  text: string;
  sender: "system" | "user";
  timestamp: string;
  animate?: boolean;
};

type ChatOption = {
  id: string;
  label: string;
  payload: string;
};

type ChatResponse = {
  narrative: string;
  options: ChatOption[];
};

export function TerminalChat() {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [pendingOptions, setPendingOptions] = useState<ChatOption[]>([]);
  const [options, setOptions] = useState<ChatOption[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [storyState, setStoryState] = useState({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  async function continueStory(payload: string) {
    setIsGenerating(true);

    const res = await fetch("/api/story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: payload,
        state: storyState,
      }),
    });

    const data: ChatResponse = await res.json();

    const systemMsg: MessageType = {
      id: crypto.randomUUID(),
      text: data.narrative,
      sender: "system",
      timestamp: new Date().toLocaleTimeString([], { hour12: false }),
      animate: true,
    };

    setMessages((prev) => [...prev, systemMsg]);
    setPendingOptions(data.options);

    setIsGenerating(false);
  }

  useEffect(() => {
    (async () => {
      await continueStory("START");
    })();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleOptionSelect = (option: ChatOption) => {
    setIsGenerating(true);
    setIsTyping(true);
    setOptions([]);

    const userMsg: MessageType = {
      id: crypto.randomUUID(),
      text: `EXECUTE: ${option.label}`,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], {
        hour12: false,
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    continueStory(option.payload);
  };

  function handleTypingComplete(messageId: string) {
    setIsTyping(false);
    setOptions(pendingOptions);
    setPendingOptions([]);

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, animate: false } : m))
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0a0a0a] text-[#00ff41] font-mono relative overflow-hidden flex flex-col">
      <ScanlineEffect />

      {/* Header / Status Bar */}
      <header className="border-b border-[#003300] bg-[#050505] p-4 z-10 flex justify-between items-center select-none">
        <div className="flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-[#00ff41]" />
          <span className="font-bold tracking-widest text-sm md:text-base">
            NEXUS_OS v1.2
          </span>
        </div>
        <div className="flex items-center space-x-4 text-xs md:text-sm text-[#00ff41] opacity-70">
          <div className="flex items-center space-x-1">
            {messages.length > 0 ? (
              <>
                <Wifi className="w-4 h-4" />
                <span className="hidden sm:inline animate-pulse">
                  CONNECTED
                </span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-[#fcab0a]" />
                <span className="hidden sm:inline animate-pulse text-[#fcab0a]">
                  CONNECTING...
                </span>
              </>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <Cpu className="w-4 h-4" />
            <span className="hidden sm:inline">{navigator.platform}</span>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="grow overflow-y-auto p-4 md:p-8 z-10 scrollbar-hide relative">
        <div className="max-w-3xl mx-auto pb-32">
          {messages.map((msg) => (
            <Message
              key={msg.id}
              text={msg.text}
              sender={msg.sender}
              timestamp={msg.timestamp}
              isLatest={msg.animate}
              onTypingComplete={() => handleTypingComplete(msg.id)}
            />
          ))}

          {/* Command Palette - Only show when not typing and it's the latest step */}
          <div
            className={`transition-all duration-500 ${
              isTyping ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
            }`}
          >
            {!isTyping && !isGenerating && options.length > 0 && (
              <CommandPalette
                options={options.map((opt) => ({
                  id: opt.id,
                  label: opt.label,
                  action: () => handleOptionSelect(opt),
                }))}
              />
            )}
          </div>

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Footer / Input Simulation */}
      <footer className="border-t border-[#003300] bg-[#050505] p-3 z-10">
        <div className="max-w-3xl mx-auto flex items-center text-sm md:text-base">
          <span className="text-[#00ff41] mr-2 font-bold">{">"}</span>
          <span className="text-[#00ff41] opacity-50 animate-pulse">_</span>
          <span className="text-[#00ff41] opacity-50 animate-pulse">
            Made by{" "}
            <a
              className="text-[#00ff41] hover:underline pl-1"
              href="https://jotape.me"
              target="_blank"
              rel="noopener noreferrer"
            >
              João Pedro
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
