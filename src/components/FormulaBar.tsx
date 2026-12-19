import React, { useMemo, useRef, useState } from 'react';
import { Check, X, ChevronDown } from 'lucide-react';
import { FUNCTION_LIBRARY } from '../engine/formulaEngine';
import { NamedRange } from '../types/spreadsheet';

interface FormulaBarProps {
  nameBoxValue: string;
  formulaValue: string;
  isEditing: boolean;
  errorValue?: string | null;
  namedRanges: NamedRange[];
  onNameBoxSubmit: (val: string) => void;
  onFormulaChange: (val: string) => void;
  onFormulaFocus: () => void;
  onCommit: () => void;
  onCancel: () => void;
  onOpenInsertFunction: () => void;
  onJumpToNamedRange: (nr: NamedRange) => void;
}

export const FormulaBar: React.FC<FormulaBarProps> = ({
  nameBoxValue,
  formulaValue,
  isEditing,
  errorValue,
  namedRanges,
  onNameBoxSubmit,
  onFormulaChange,
  onFormulaFocus,
  onCommit,
  onCancel,
  onOpenInsertFunction,
  onJumpToNamedRange,
}) => {
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [showNamesMenu, setShowNamesMenu] = useState(false);
  const [selectedAcIdx, setSelectedAcIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Extract trailing formula function token for autocomplete
  const activeToken = useMemo(() => {
    if (!formulaValue.startsWith('=')) return '';
    const match = formulaValue.match(/([A-Za-z][A-Za-z0-9.]*)$/);
    return match ? match[1].toUpperCase() : '';
  }, [formulaValue]);

  // Active function syntax hint when cursor is inside a function call like =SUM(
  const activeHint = useMemo(() => {
    if (!formulaValue.startsWith('=')) return null;
    const matches = Array.from(formulaValue.matchAll(/([A-Z][A-Z0-9.]*)\s*\(/gi));
    if (matches.length === 0) return null;
    const last = matches[matches.length - 1][1].toUpperCase();
    return FUNCTION_LIBRARY.find((f) => f.name.toUpperCase() === last) || null;
  }, [formulaValue]);

  const suggestions = useMemo(() => {
    if (!isEditing || !activeToken || activeToken.length < 1) return [];
    // Hide autocomplete if exact match already followed by '('
    if (formulaValue.endsWith('(')) return [];
    return FUNCTION_LIBRARY.filter((f) => f.name.toUpperCase().startsWith(activeToken)).slice(0, 7);
  }, [isEditing, activeToken, formulaValue]);

  const applySuggestion = (fnName: string) => {
    const replaced = formulaValue.replace(/([A-Za-z][A-Za-z0-9.]*)$/, `${fnName}(`);
    onFormulaChange(replaced);
    setSelectedAcIdx(0);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <div
      className="relative h-9 sm:h-8 min-h-[32px] w-full flex items-center gap-1.5 px-2 border-b shrink-0 no-print"
      style={{
        backgroundColor: 'var(--ss-formulabar-bg)',
        borderColor: 'var(--ss-ribbon-border)',
        color: 'var(--ss-cell-text)',
      }}
    >
      {/* Name Box */}
      <div className="relative flex items-center shrink-0">
        <input
          type="text"
          aria-label="Name Box"
          value={nameDraft !== null ? nameDraft : nameBoxValue}
          onChange={(e) => setNameDraft(e.target.value)}
          onFocus={(e) => {
            setNameDraft(nameBoxValue);
            e.target.select();
          }}
          onBlur={() => setNameDraft(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onNameBoxSubmit((nameDraft ?? nameBoxValue).trim());
              setNameDraft(null);
              (e.target as HTMLInputElement).blur();
            } else if (e.key === 'Escape') {
              setNameDraft(null);
              (e.target as HTMLInputElement).blur();
            }
          }}
          className="w-[72px] sm:w-[92px] h-6 px-2 text-xs font-mono-num font-medium border rounded-l outline-none focus:border-[var(--ss-primary)]"
          style={{
            backgroundColor: 'var(--ss-input-bg)',
            borderColor: 'var(--ss-input-border)',
            color: 'var(--ss-cell-text)',
          }}
        />
        <button
          onClick={() => setShowNamesMenu((v) => !v)}
          className="h-6 px-1 border border-l-0 rounded-r hover:bg-[var(--ss-ribbon-hover)] transition-colors cursor-pointer"
          style={{ borderColor: 'var(--ss-input-border)' }}
          title="Named Ranges"
        >
          <ChevronDown className="w-3 h-3 opacity-70" />
        </button>

        {showNamesMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowNamesMenu(false)} />
            <div
              className="absolute left-0 top-7 z-50 w-52 rounded-md border py-1 text-xs"
              style={{
                backgroundColor: 'var(--ss-panel-bg)',
                borderColor: 'var(--ss-panel-border)',
                boxShadow: 'var(--ss-shadow)',
              }}
            >
              {namedRanges.length === 0 ? (
                <div className="px-3 py-2 opacity-60">No named ranges yet</div>
              ) : (
                namedRanges.map((nr) => (
                  <button
                    key={nr.id}
                    onClick={() => {
                      onJumpToNamedRange(nr);
                      setShowNamesMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[var(--ss-ribbon-hover)] flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-semibold truncate">{nr.name}</span>
                    <span className="opacity-60 font-mono-num text-[10px] ml-2 truncate">{nr.ref}</span>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Cancel / Enter / fx controls */}
      <div
        className="flex items-center border rounded overflow-hidden shrink-0 h-6"
        style={{ borderColor: 'var(--ss-input-border)' }}
      >
        <button
          onClick={onCancel}
          disabled={!isEditing}
          className="px-1.5 h-full hover:bg-red-500/15 hover:text-red-600 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-default"
          title="Cancel (Esc)"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4" style={{ backgroundColor: 'var(--ss-input-border)' }} />
        <button
          onClick={onCommit}
          disabled={!isEditing}
          className="px-1.5 h-full hover:bg-emerald-500/15 hover:text-emerald-600 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-default"
          title="Enter (Return)"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4" style={{ backgroundColor: 'var(--ss-input-border)' }} />
        <button
          onClick={onOpenInsertFunction}
          className="px-2 h-full font-serif italic font-bold text-xs hover:bg-[var(--ss-ribbon-hover)] transition-colors cursor-pointer"
          style={{ color: 'var(--ss-primary)' }}
          title="Insert Function"
        >
          fx
        </button>
      </div>

      {/* Formula Input Field */}
      <div className="relative flex-1 min-w-0 h-6 flex items-center">
        <input
          ref={inputRef}
          type="text"
          aria-label="Formula Input"
          value={formulaValue}
          onFocus={onFormulaFocus}
          onChange={(e) => {
            onFormulaChange(e.target.value);
            setSelectedAcIdx(0);
          }}
          onKeyDown={(e) => {
            if (suggestions.length > 0) {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedAcIdx((i) => (i + 1) % suggestions.length);
                return;
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedAcIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
                return;
              }
              if (e.key === 'Tab') {
                e.preventDefault();
                applySuggestion(suggestions[selectedAcIdx].name);
                return;
              }
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              onCommit();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              onCancel();
            }
          }}
          placeholder="Enter value or formula (e.g. =SUM(A1:A10))"
          className="w-full h-full px-2 text-xs font-mono-num border rounded outline-none focus:border-[var(--ss-primary)]"
          style={{
            backgroundColor: 'var(--ss-input-bg)',
            borderColor: errorValue ? '#dc2626' : 'var(--ss-input-border)',
            color: 'var(--ss-cell-text)',
          }}
        />

        {/* Inline error badge */}
        {errorValue && !isEditing && (
          <span className="hidden sm:inline-flex items-center text-[11px] font-mono-num font-semibold text-red-600 dark:text-red-400 px-2 shrink-0 whitespace-nowrap">
            {errorValue}
          </span>
        )}

        {/* Formula Autocomplete Dropdown */}
        {suggestions.length > 0 && (
          <div
            className="absolute left-0 top-7 z-50 w-80 max-w-[90vw] rounded-md border py-1 text-xs"
            style={{
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-panel-border)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            {suggestions.map((fn, i) => (
              <button
                key={fn.name}
                onMouseDown={(e) => {
                  e.preventDefault();
                  applySuggestion(fn.name);
                }}
                className="w-full text-left px-3 py-1.5 flex items-baseline justify-between gap-2 cursor-pointer"
                style={{
                  backgroundColor: i === selectedAcIdx ? 'var(--ss-primary-soft)' : 'transparent',
                }}
              >
                <span className="font-mono-num font-semibold" style={{ color: 'var(--ss-primary)' }}>
                  {fn.name}
                </span>
                <span className="text-[11px] opacity-70 truncate">{fn.description}</span>
              </button>
            ))}
          </div>
        )}

        {/* Live Function Syntax Tooltip */}
        {isEditing && activeHint && suggestions.length === 0 && (
          <div
            className="absolute left-0 top-7 z-50 px-2.5 py-1 rounded border text-[11px] font-mono-num whitespace-nowrap"
            style={{
              backgroundColor: 'var(--ss-panel-bg)',
              borderColor: 'var(--ss-primary-border)',
              color: 'var(--ss-panel-text)',
              boxShadow: 'var(--ss-shadow)',
            }}
          >
            <strong style={{ color: 'var(--ss-primary)' }}>{activeHint.syntax}</strong>
            <span className="ml-2 font-sans opacity-75">{activeHint.description}</span>
          </div>
        )}
      </div>
    </div>
  );
};
