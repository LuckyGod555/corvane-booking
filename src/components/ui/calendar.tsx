"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { buttonStyles } from "./button-styles";

interface Props {
  value?: string;
  onChange: (date: string) => void;
  minDate: string;
  maxDate: string;
  isDateDisabled?: (date: string) => boolean;
}

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const toKey = (date: Date) => format(date, "yyyy-MM-dd");

export default function Calendar({ value, onChange, minDate, maxDate, isDateDisabled }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(parseISO(value ?? minDate)));

  const days = eachDayOfInterval({
    start: startOfWeek(month),
    end: endOfWeek(endOfMonth(month))
  });
  const canGoBack = toKey(endOfMonth(addMonths(month, -1))) >= minDate;
  const canGoForward = toKey(addMonths(month, 1)) <= maxDate;

  const handlePrevious = () => setMonth((current) => addMonths(current, -1));

  const handleNext = () => setMonth((current) => addMonths(current, 1));

  return (
    <div className="w-full max-w-sm">
      <div className="mb-3 flex items-center justify-between">
        <p aria-live="polite" className="font-display text-lg font-semibold">
          {format(month, "MMMM yyyy")}
        </p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={!canGoBack}
            aria-label="Previous month"
            className={buttonStyles({
              variant: "ghost",
              size: "icon",
              className: "size-9"
            })}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!canGoForward}
            aria-label="Next month"
            className={buttonStyles({
              variant: "ghost",
              size: "icon",
              className: "size-9"
            })}
          >
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((weekday) => (
          <span key={weekday} aria-hidden className="py-1 text-xs font-medium text-muted">
            {weekday}
          </span>
        ))}
        {days.map((day) => {
          const key = toKey(day);
          const outside = !isSameMonth(day, month);
          const disabled =
            outside || key < minDate || key > maxDate || (isDateDisabled?.(key) ?? false);
          const selected = key === value;

          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              aria-label={format(day, "EEEE, MMMM d, yyyy")}
              onClick={() => onChange(key)}
              className={cn(
                "aspect-square rounded-lg text-sm tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                outside && "invisible",
                selected && "bg-primary font-semibold text-primary-fg",
                !selected && !disabled && "text-fg hover:bg-surface-muted",
                !selected && disabled && "text-muted/50"
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
