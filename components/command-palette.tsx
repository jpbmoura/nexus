"use client";
import { useState } from "react";

interface CommandOption {
  id: string;
  label: string;
  action: () => void;
}
interface CommandPaletteProps {
  options: CommandOption[];
  disabled?: boolean;
}
export function CommandPalette({
  options,
  disabled = false,
}: CommandPaletteProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleSelect = (index: number) => {
    if (disabled) return;
    setSelectedIndex(index);

    setTimeout(() => {
      options[index].action();
      setSelectedIndex(null);
    }, 400);
  };
  return (
    <div
      className={`mt-4 border-t border-[#003300] pt-4 transition-opacity duration-500 ${
        disabled ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="text-[#4a4a4a] text-xs mb-3 uppercase tracking-widest">
        Comandos Disponíveis:
      </div>
      <div className="grid grid-cols-1 gap-2">
        {options.map((option, index) => (
          <button
            key={option.id}
            onClick={() => handleSelect(index)}
            disabled={disabled}
            className={`
              group relative flex items-center w-full text-left px-4 py-3 
              font-mono text-sm transition-all duration-200
              border border-transparent hover:border-[#00ff41]
              focus:outline-none focus:border-[#00ff41]
              ${
                selectedIndex === index
                  ? "bg-[#00ff41] text-black"
                  : "bg-[#001100] text-[#00ffff]"
              }
            `}
          >
            <span
              className={`
              mr-4 font-bold opacity-50 group-hover:opacity-100
              ${selectedIndex === index ? "text-black" : "text-[#00ff41]"}
            `}
            >
              {index + 1 < 10 ? `0${index + 1}` : index + 1}
            </span>

            <span className="grow uppercase tracking-wider group-hover:text-glow-cyan">
              {option.label}
            </span>

            {selectedIndex === index && (
              <span className="animate-pulse font-bold">EXECUTING...</span>
            )}

            <div
              className={`
              absolute left-0 top-0 bottom-0 w-1 bg-[#00ff41] transform scale-y-0 transition-transform duration-200
              group-hover:scale-y-100
              ${selectedIndex === index ? "scale-y-100" : ""}
            `}
            />
          </button>
        ))}
      </div>
      <div className="mt-4 text-[#4a4a4a] text-xs">
        <span className="mr-2">[KEYBOARD_INPUT_DETECTED]</span>
        Press <span className="text-[#00ff41]">1-{options.length}</span> to
        select
      </div>
    </div>
  );
}
