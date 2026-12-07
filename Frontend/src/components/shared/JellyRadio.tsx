import React, { useState } from "react";
import { motion } from "framer-motion";

export interface JellyRadioItemObj {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export type JellyRadioItem = string | JellyRadioItemObj;

export interface JellyRadioProps {
  items: JellyRadioItem[];
  defaultValue?: string;
  value?: string;
  onChange?: (value: string, index: number) => void;
  multiple?: boolean;
  selectedValues?: string[];
  onMultiChange?: (values: string[]) => void;
  chipColor?: string;
  activeColor?: string;
  textColor?: string;
  activeTextColor?: string;
  size?: "sm" | "md" | "lg";
  gap?: number;
  radius?: number;
  swell?: number;
  barge?: number;
  shrink?: number;
  jelly?: number;
  bounce?: number;
  stagger?: number;
  stiffness?: number;
  className?: string;
}

const normalizeItem = (item: JellyRadioItem): JellyRadioItemObj =>
  typeof item === "string" ? { value: item, label: item } : item;

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "px-3 py-2.5 text-xs sm:text-sm",
  lg: "px-4 py-3 text-sm",
};

const JellyRadio: React.FC<JellyRadioProps> = ({
  items,
  defaultValue,
  value,
  onChange,
  multiple = false,
  selectedValues,
  onMultiChange,
  chipColor = "#27272a",
  activeColor = "#f5f5f5",
  textColor = "#f5f5f5",
  activeTextColor = "#18181b",
  size = "md",
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  className = "",
}) => {
  const normalized = items.map(normalizeItem);
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? normalized[0]?.value ?? ""
  );
  const [internalMulti, setInternalMulti] = useState<string[]>(
    selectedValues ?? []
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeSingle = value !== undefined ? value : internalValue;
  const activeMulti = selectedValues !== undefined ? selectedValues : internalMulti;

  const isSelected = (itemValue: string) =>
    multiple ? activeMulti.includes(itemValue) : activeSingle === itemValue;

  const handleSelect = (item: JellyRadioItemObj, idx: number) => {
    if (item.disabled) return;

    if (multiple) {
      const next = activeMulti.includes(item.value)
        ? activeMulti.filter((v) => v !== item.value)
        : [...activeMulti, item.value];
      if (selectedValues === undefined) {
        setInternalMulti(next);
      }
      onMultiChange?.(next);
      return;
    }

    if (value === undefined) {
      setInternalValue(item.value);
    }
    onChange?.(item.value, idx);
  };

  const damping = Math.max(10, Math.round(28 - bounce * 24 - jelly * 4));
  const mass = Math.max(0.5, 0.7 + jelly * 0.25);

  return (
    <div
      role={multiple ? "group" : "radiogroup"}
      className={className || "flex flex-wrap items-center"}
      style={{ gap: `${gap}px` }}
    >
      {normalized.map((item, idx) => {
        const selected = isSelected(item.value);
        const neighborOffset =
          hoveredIdx !== null && hoveredIdx !== idx
            ? hoveredIdx < idx
              ? barge * 0.35
              : -barge * 0.35
            : 0;

        return (
          <motion.button
            key={item.value}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={selected}
            disabled={item.disabled}
            onClick={() => handleSelect(item, idx)}
            onHoverStart={() => !item.disabled && setHoveredIdx(idx)}
            onHoverEnd={() => setHoveredIdx(null)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: item.disabled ? 0.45 : 1,
              scale: selected ? 1 + swell * 0.15 : 1,
              x: neighborOffset,
            }}
            whileHover={
              item.disabled
                ? undefined
                : {
                    scale: 1 + swell * 0.28,
                    transition: { type: "spring", stiffness, damping, mass },
                  }
            }
            whileTap={
              item.disabled
                ? undefined
                : {
                    scale: 1 - shrink,
                    scaleX: 1 + jelly * 0.06,
                    scaleY: 1 - jelly * 0.05,
                    transition: { type: "spring", stiffness: stiffness * 1.15, damping },
                  }
            }
            transition={{
              type: "spring",
              stiffness,
              damping,
              mass,
              delay: Math.min(idx * (stagger / 1000), 0.35),
            }}
            className={`relative inline-flex items-center justify-center gap-1.5 font-semibold select-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${SIZE_CLASSES[size]} ${
              item.disabled ? "cursor-not-allowed" : "cursor-pointer"
            }`}
            style={{
              backgroundColor: selected ? activeColor : chipColor,
              color: selected ? activeTextColor : textColor,
              borderRadius: `${radius}px`,
              border: selected
                ? "1px solid rgba(255,255,255,0.45)"
                : "1px solid rgba(255,255,255,0.08)",
              boxShadow: selected
                ? "0 6px 20px -4px rgba(246, 201, 201, 0.25)"
                : "none",
            }}
          >
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            <span className="truncate">{item.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default JellyRadio;
