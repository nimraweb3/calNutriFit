import { ChevronLeft, ChevronRight, Flame, Target } from "lucide-react";
import { dayKey, shiftDay } from "./engine";
export function WeekCalendar({
  date,
  onChange,
}: {
  date: string;
  onChange: (date: string) => void;
}) {
  const chosen = new Date(date + "T12:00:00"),
    offset = (chosen.getDay() + 6) % 7,
    start = shiftDay(date, -offset);
  return (
    <section className="week-calendar" aria-label="Journal week">
      <div className="section-title">
        <h2>
          {chosen.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="week-controls">
          <button
            className="icon-button"
            aria-label="Previous week"
            onClick={() => onChange(shiftDay(date, -7))}
          >
            <ChevronLeft size={17} />
          </button>
          <button className="text-button" onClick={() => onChange(dayKey())}>
            Today
          </button>
          <button
            className="icon-button"
            aria-label="Next week"
            onClick={() => onChange(shiftDay(date, 7))}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="week-days">
        {Array.from({ length: 7 }, (_, i) => shiftDay(start, i)).map((d) => (
          <button
            key={d}
            className={`${d === date ? "selected" : ""} ${d === dayKey() ? "is-today" : ""}`}
            aria-pressed={d === date}
            aria-label={new Date(d + "T12:00:00").toLocaleDateString(
              undefined,
              {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              },
            )}
            onClick={() => onChange(d)}
          >
            <span>
              {new Date(d + "T12:00:00").toLocaleDateString(undefined, {
                weekday: "short",
              })}
            </span>
            <strong>{Number(d.slice(-2))}</strong>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
export function CalorieGauge({
  consumed,
  target,
  burned,
}: {
  consumed: number;
  target?: number;
  burned: number;
}) {
  const valid = target !== undefined && Number.isFinite(target) && target > 0,
    ratio = valid ? Math.max(0, Math.min(1, consumed / target!)) : 0;
  const remaining = valid ? target! - consumed : undefined;
  return (
    <section className="calorie-card">
      <div className="section-title">
        <h2>
          <Flame size={18} /> Daily energy
        </h2>
        <span>kcal</span>
      </div>
      <div className="gauge-layout">
        <div className="calorie-gauge">
          <svg viewBox="0 0 240 150" aria-hidden="true">
            <path
              className="gauge-track"
              d="M 24 122 A 96 96 0 0 1 216 122"
              pathLength="100"
            />
            <path
              className="gauge-value"
              d="M 24 122 A 96 96 0 0 1 216 122"
              pathLength="100"
              strokeDasharray={`${ratio * 100} 100`}
            />
          </svg>
          <div className="gauge-label">
            <strong>{Math.round(consumed).toLocaleString()}</strong>
            <span>consumed</span>
          </div>
        </div>
        <div className="energy-facts">
          <p>
            <Target size={18} />
            <span>
              Daily target
              <strong>
                {valid ? Math.round(target!).toLocaleString() : "Not set"}
              </strong>
            </span>
          </p>
          <p>
            <Flame size={18} />
            <span>
              Exercise estimate
              <strong>{Math.round(burned).toLocaleString()}</strong>
            </span>
          </p>
        </div>
      </div>
      <div className="calorie-footer">
        <span>
          {remaining === undefined
            ? "Log at your own pace"
            : remaining < 0
              ? "Above today’s target"
              : "Remaining today"}
        </span>
        <strong>
          {remaining === undefined
            ? "No target needed"
            : `${Math.round(Math.abs(remaining)).toLocaleString()} kcal`}
        </strong>
      </div>
    </section>
  );
}
