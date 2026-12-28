import { Check, Copy, Download, Upload, X } from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Habit } from '../types/habit';
import { validateHabitsPayload } from '../utils/sampleData';

interface ExportImportModalProps {
  habits: Habit[];
  onImport: (imported: Habit[]) => void;
  onClose: () => void;
}

export function ExportImportModal({
  habits,
  onImport,
  onClose,
}: ExportImportModalProps) {
  const [pasteValue, setPasteValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const jsonString = JSON.stringify(habits, null, 2);

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `habitrail-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy to clipboard.');
    }
  };

  const processJsonText = (text: string) => {
    setError(null);
    try {
      const parsed = JSON.parse(text);
      const valid = validateHabitsPayload(parsed);
      if (!valid) {
        setError('Invalid habit backup JSON format.');
        return;
      }
      onImport(valid);
      onClose();
    } catch {
      setError('Malformed JSON. Check syntax and try again.');
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        processJsonText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export or Import Habits JSON"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-2.5 pt-12 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full rounded-xl border border-[#27272A] bg-[#141417] p-3 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-zinc-100">
            Backup & Restore JSON
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded p-0.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X size={14} />
          </button>
        </div>

        {/* Export Section */}
        <div className="mb-3 rounded-lg border border-[#27272A] bg-[#09090B] p-2.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-300">
              Export ({habits.length} habit{habits.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#27272A] bg-[#141417] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-[#1B1B20]"
            >
              <Download size={12} />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#27272A] bg-[#141417] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-[#1B1B20]"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Import Section */}
        <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-2.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-300">
              Import JSON
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <Upload size={11} />
              <span>Load File</span>
            </button>
          </div>

          <textarea
            value={pasteValue}
            onChange={(e) => {
              setPasteValue(e.target.value);
              if (error) setError(null);
            }}
            rows={4}
            placeholder="Paste exported JSON array here..."
            className="mb-2 w-full resize-none rounded-md border border-[#27272A] bg-[#141417] p-2 font-mono text-[10px] text-zinc-200 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none"
          />

          {error && (
            <p className="mb-2 text-[11px] text-rose-400">{error}</p>
          )}

          <button
            type="button"
            disabled={!pasteValue.trim()}
            onClick={() => processJsonText(pasteValue)}
            className="w-full rounded-md bg-zinc-100 py-1.5 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-40"
          >
            Restore from Pasted JSON
          </button>
        </div>
      </div>
    </div>
  );
}
