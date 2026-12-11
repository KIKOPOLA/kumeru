"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export function SelectMenu({
  id,
  labelId,
  name,
  value,
  defaultValue = "",
  options = [],
  placeholder = "Pilih opsi...",
  ariaLabel,
  onChange,
  disabled = false,
  tone = "default",
}) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const selectedOption = options.find((opt) => String(opt.value) === String(currentValue));

  useEffect(() => {
    if (!open) return undefined;
    function handleOutside(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function openMenu() {
    if (disabled) return;
    const idx = options.findIndex((opt) => String(opt.value) === String(currentValue));
    setActiveIndex(idx >= 0 ? idx : 0);
    setOpen(true);
  }

  function commitSelection(option) {
    if (!isControlled) setInternalValue(option.value);
    setOpen(false);
    onChange?.(option.value);
    buttonRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (disabled) return;
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (!open) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, options.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % Math.max(1, options.length));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (options[activeIndex]) commitSelection(options[activeIndex]);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const surfaceClass =
    tone === "subtle"
      ? "bg-[#eef1f6] hover:bg-white border-[#b9c2d0]"
      : "bg-white hover:border-[#9e9788] border-[#b9c2d0]";

  return (
    <div ref={rootRef} className="relative w-full" onKeyDown={handleKeyDown}>
      {name && <input type="hidden" name={name} value={currentValue ?? ""} />}

      <button
        ref={buttonRef}
        id={controlId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg border px-3 text-left text-sm transition-all ${surfaceClass} ${
          open ? "border-[#14111d] bg-white ring-3 ring-[#d94e16]/13" : ""
        } disabled:opacity-55`}
      >
        <span className={`truncate ${selectedOption ? "font-medium text-[#14111d]" : "text-[#6d6978]"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#524e5e] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            open ? "rotate-180 text-[#14111d]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={labelId ?? controlId}
          className="animate-popover absolute left-0 right-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[#dbd6c9] bg-white p-1.5 shadow-[0_12px_28px_-6px_rgba(20,17,29,0.14)]"
        >
          {options.map((opt, index) => {
            const isSelected = String(opt.value) === String(currentValue);
            const isHighlighted = index === activeIndex;
            return (
              <li
                key={String(opt.value)}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commitSelection(opt)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  isSelected
                    ? "bg-[#14111d] font-semibold text-white"
                    : isHighlighted
                    ? "bg-[#e4e9f1] text-[#14111d]"
                    : "text-[#2c2838]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#ff8f63]" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
