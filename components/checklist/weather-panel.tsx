"use client";

import { CloudRain, Info, Thermometer } from "lucide-react";
import type { WeatherSummary } from "@/lib/types";

interface Props {
  weather: WeatherSummary;
}

/**
 * Weather card.
 *
 * Deliberately explicit about whether these are real forecast numbers or a
 * seasonal guess. Showing an invented 7-day forecast for a trip three months
 * out would look more impressive and be actively misleading.
 */
export function WeatherPanel({ weather }: Props) {
  const isForecast = weather.source === "forecast";

  return (
    <div className="glass rounded-3xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {weather.place}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/45">
            {isForecast ? (
              <>
                <CloudRain size={12} />
                Outlook for your dates
              </>
            ) : (
              <>
                <Info size={12} />
                Seasonal estimate — not a forecast
              </>
            )}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="flex items-center gap-1 text-lg font-bold tabular-nums text-white">
            <Thermometer size={15} className="text-accent-400" />
            {weather.avgLow}°–{weather.avgHigh}°
          </p>
          <p className="text-[11px] capitalize text-white/40">
            {weather.climate}
            {weather.rainy ? " · rain likely" : ""}
          </p>
        </div>
      </div>

      {isForecast && weather.days.length > 0 ? (
        <ul className="no-scrollbar mt-3.5 flex gap-2 overflow-x-auto pb-1">
          {weather.days.map((day) => (
            <li
              key={day.date}
              className="flex w-[62px] shrink-0 flex-col items-center gap-1 rounded-2xl bg-white/[0.06] py-2.5"
            >
              <span className="text-[10px] font-medium uppercase text-white/45">
                {new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, {
                  weekday: "short",
                })}
              </span>
              <span className="text-base">{day.emoji}</span>
              <span className="text-[11px] font-semibold tabular-nums text-white">
                {day.tempMax}°
              </span>
              <span className="text-[10px] tabular-nums text-white/40">
                {day.tempMin}°
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {weather.advice.length > 0 ? (
        <ul className="mt-3.5 flex flex-col gap-1.5 border-t border-white/8 pt-3">
          {weather.advice.map((line) => (
            <li key={line} className="flex gap-2 text-xs leading-relaxed text-white/55">
              <span className="text-accent-400">•</span>
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
