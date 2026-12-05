import React from "react";
import { Gauge } from "lucide-react";

type Props = {
    score: number; // Expecting 0-100 here as provided by the modal
}

const ScoreMeter: React.FC<Props> = ({ score }) => {
    const normalizedScore = Math.min(100, Math.max(0, Math.round(score)));

    const getLevel = (s: number) => {
        if (s >= 80) return { label: "Excellent", text: "text-green-700 dark:text-green-300" };
        if (s >= 60) return { label: "Strong", text: "text-blue-700 dark:text-blue-300" };
        if (s >= 40) return { label: "Average", text: "text-amber-700 dark:text-amber-300" };
        return { label: "Low", text: "text-red-700 dark:text-red-300" };
    };

    const level = getLevel(normalizedScore);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
                    <Gauge size={14} className="text-neutral-400" /> Match score
                </span>
                <span className={`text-lg font-semibold tracking-tight ${level.text}`}>
                    {normalizedScore}%
                </span>
            </div>

            <div className="relative group">
                {/* Background Track */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                    <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-500"
                        style={{ width: `${normalizedScore}%` }}
                    ></div>
                </div>
                {/* Tooltip hint on hover (simple) */}
                <div className="absolute top-0 right-0 -translate-y-full opacity-0 group-hover:opacity-100 transition-opacity pb-1">
                    <span className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-[10px] text-neutral-700 shadow-sm dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                        {level.label} Match
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <span className={`text-[10px] font-semibold uppercase tracking-wide ${level.text}`}>
                    {level.label}
                </span>
                <span className="text-[10px] font-medium uppercase text-neutral-400">
                    Skill & workload fit
                </span>
            </div>
        </div>
    );
};

export default ScoreMeter;