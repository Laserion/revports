import React from "react";
import { Check, Copy, LucideIcon } from "lucide-react";

// -------------------- Navigation tab button --------------------

interface TabButtonProps {
  id: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export function TabButton({ id, icon: Icon, label, isActive, onClick }: TabButtonProps) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={`flex-1 min-w-[130px] font-medium text-xs sm:text-sm py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
        isActive
          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/15"
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

// -------------------- Firewall / PowerShell command card --------------------

interface FixCommandCardProps {
  id: string;
  dotColor: string;
  title: string;
  description: string;
  command: string;
  commandColor: string;
  copyId: string;
  copiedCommandId: string | null;
  onCopy: (text: string, isScript: boolean, commandId: string) => void;
}

export function FixCommandCard({
  id,
  dotColor,
  title,
  description,
  command,
  commandColor,
  copyId,
  copiedCommandId,
  onCopy,
}: FixCommandCardProps) {
  const copied = copiedCommandId === copyId;
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
          <h4 className="font-semibold text-white text-sm">{title}</h4>
        </div>
        <p className="text-xs text-slate-400">{description}</p>
        <div className={`bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono whitespace-pre-wrap ${commandColor}`}>
          {command}
        </div>
      </div>
      <button
        id={id}
        onClick={() => onCopy(command, false, copyId)}
        className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700/50 text-white"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        {copied ? "¡Comando Copiado!" : "Copiar Comando PowerShell"}
      </button>
    </div>
  );
}

// -------------------- Simulator toggle group --------------------

export interface SimToggleOption {
  id: string;
  label: string;
  isActive: boolean;
  activeClass: string;
  onClick: () => void;
}

interface SimToggleGroupProps {
  title: string;
  helper?: string;
  options: SimToggleOption[];
}

export function SimToggleGroup({ title, helper, options }: SimToggleGroupProps) {
  return (
    <div className="space-y-2">
      <span className="text-xs text-slate-300 font-semibold uppercase font-mono tracking-widest block">{title}</span>
      {helper && <p className="text-[10px] text-slate-400">{helper}</p>}
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            id={opt.id}
            onClick={opt.onClick}
            className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
              opt.isActive ? opt.activeClass : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
