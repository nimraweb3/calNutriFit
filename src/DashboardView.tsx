import {
  Flame,
  Droplets,
  Footprints,
  Plus,
  ArrowUpRight,
  Camera,
  Dumbbell,
  Scale,
  Pill,
} from "lucide-react";
import { CalorieGauge, WeekCalendar } from "./WellnessUI";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { dayKey, shiftDay, targets, type Store } from "./engine";
import { dailyBalance } from "./daily-balance";
import type { UpdateJournal } from "./preferences";
import GoalPanel from "./GoalPanel";
import NutrientOverview from "./NutrientOverview";
export default function DashboardView({
  data,
  date,
  save,
  open,
  meals,
  dateControl,
  onDateChange,
}: {
  data: Store;
  date: string;
  save: UpdateJournal;
  open: (s: string) => void;
  meals: ReactNode;
  dateControl: ReactNode;
  onDateChange: (date: string) => void;
}) {
  const navigate = useNavigate(),
    { nutrients: n, burned, net } = dailyBalance(data, date),
    target = targets(data.profile),
    check = data.dailyCheckIns?.find((c) => c.date === date);
  const [water, setWater] = useState(String(check?.water ?? 0)),
    [steps, setSteps] = useState(String(check?.steps ?? 0)),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const baseline = useRef(JSON.stringify(check)),
    dirty = useRef(false);
  useEffect(() => {
    if (!dirty.current) {
      baseline.current = JSON.stringify(check);
      setWater(String(check?.water ?? 0));
      setSteps(String(check?.steps ?? 0));
    }
  }, [check]);
  const name = data.profile?.name?.split(" ")[0] || "there",
    hour = new Date().getHours(),
    greeting =
      hour < 12
        ? "Good morning"
        : hour < 18
          ? "Good afternoon"
          : "Good evening";
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(date, i - 6));
  const calorieDays = days.map((d) => ({
    date: d,
    value:
      data.entries.some((e) => e.date === d) ||
      data.supplementHistory.some((e) => e.date === d) ||
      data.supplements.some((s) => s.taken.includes(d))
        ? dailyBalance(data, d).nutrients.calories
        : null,
  }));
  const max = Math.max(1, ...calorieDays.map((d) => d.value ?? 0));
  const weights = [...data.weights]
      .filter((w) => w.date <= date)
      .sort((a, b) => a.date.localeCompare(b.date)),
    latest = weights.at(-1);
  const recent = [
    ...data.entries.map((e) => ({
      id: e.id,
      date: e.date,
      label: `${e.meal} · ${e.food.name}`,
    })),
    ...data.workouts.map((w) => ({
      id: w.id,
      date: w.date,
      label: `Workout · ${w.name}`,
    })),
    ...data.weights.map((w) => ({
      id: w.id,
      date: w.date,
      label: "Weight updated",
    })),
    ...data.supplementHistory.map((s) => ({
      id: s.id,
      date: s.date,
      label: `Supplement · ${s.name}`,
    })),
  ]
    .filter((r) => r.date <= date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const fmt = (v: number) => Math.round(v).toLocaleString();
  return (
    <div className="command-center">
      <div className="page-heading dashboard-heading">
        <div className="greeting">
          <span className="greeting-avatar">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <span className="eyebrow">{greeting}</span>
            <h1>
              {name === "there"
                ? "Your daily journal"
                : `${name}’s daily journal`}
            </h1>
          </div>
        </div>
        {dateControl}
      </div>
      <div className="dashboard-layout">
        <div className="dashboard-main">
          <WeekCalendar date={date} onChange={onDateChange} />
          <CalorieGauge
            consumed={n.calories}
            target={target?.calories}
            burned={burned}
          />
          <div className="macro-grid">
            {(["protein", "carbs", "fat", "fiber"] as const).map((k) => (
              <section className={`macro-card macro-${k}`} key={k}>
                <span>
                  {k === "carbs" ? "Carbs" : k[0].toUpperCase() + k.slice(1)}
                </span>
                <strong>
                  {fmt(n[k])}
                  <small> / {target ? target[k] : "—"} g</small>
                </strong>
                <progress
                  aria-label={`${k} intake`}
                  max={target?.[k] || 1}
                  value={target ? Math.min(n[k], target[k]) : 0}
                />
                <small>
                  {target
                    ? `${fmt(Math.max(0, target[k] - n[k]))} g remaining`
                    : "Target not set"}
                </small>
              </section>
            ))}
          </div>
          <div className="energy-context">
            <span>
              Net energy <strong>{fmt(net)} kcal</strong>
            </span>
            <button className="text-button" onClick={() => open("preferences")}>
              Edit targets
            </button>
            <details>
              <summary>How this is calculated</summary>
              <p>
                Food + supplements − exercise = net. Your food target includes
                usual activity; exercise is not added again. Targets are
                estimates, not medical advice.
              </p>
            </details>
          </div>
          <section className="diary-section">
            <div className="section-title">
              <h2>Your meals</h2>
              <button className="text-button" onClick={() => navigate("/food")}>
                View diary <ArrowUpRight size={16} />
              </button>
            </div>
            {meals}
          </section>
          <div className="quick-actions">
            {[
              [Dumbbell, "workout", "Workout"],
              [Scale, "weight", "Weight"],
              [Pill, "supplement", "Supplement"],
            ].map(([Icon, id, label]: any) => (
              <button
                className="button secondary"
                key={id}
                onClick={() => open(id)}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
            <button
              className="button secondary"
              onClick={() => navigate("/profile#progress-photos")}
            >
              <Camera size={17} />
              Progress photo
            </button>
          </div>
          <GoalPanel data={data} date={date} save={save} />
          <section className="card checkin-card">
            <div className="section-title">
              <h2>Water & movement</h2>
              <Droplets size={20} />
            </div>
            <div className="checkin-values">
              <span>
                <Droplets size={20} />
                <strong>{check ? fmt(check.water) : "—"}</strong> ml water
              </span>
              <span>
                <Footprints size={20} />
                <strong>{check ? fmt(check.steps) : "—"}</strong> steps
              </span>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                setError("");
                if (baseline.current !== JSON.stringify(check)) {
                  setError(
                    "This check-in changed elsewhere. Review the latest totals before replacing it.",
                  );
                  return;
                }
                if (
                  !Number.isFinite(+water) ||
                  +water < 0 ||
                  +water > 20000 ||
                  !Number.isInteger(+steps) ||
                  +steps < 0 ||
                  +steps > 200000
                ) {
                  setError(
                    "Enter water from 0–20,000 ml and steps from 0–200,000.",
                  );
                  return;
                }
                setBusy(true);
                try {
                  if (
                    !(await save((s) => ({
                      ...s,
                      dailyCheckIns: [
                        ...(s.dailyCheckIns || []).filter(
                          (c) => c.date !== date,
                        ),
                        { date, water: +water, steps: +steps },
                      ],
                    })))
                  )
                    setError("Not saved. Your values are still here.");
                  else {
                    dirty.current = false;
                    baseline.current = JSON.stringify({
                      date,
                      water: +water,
                      steps: +steps,
                    });
                  }
                } finally {
                  setBusy(false);
                }
              }}
            >
              <div className="form-grid two">
                <label className="field">
                  Water total (ml)
                  <input
                    type="number"
                    min="0"
                    max="20000"
                    value={water}
                    onChange={(e) => {
                      dirty.current = true;
                      setWater(e.target.value);
                    }}
                  />
                </label>
                <label className="field">
                  Steps total
                  <input
                    type="number"
                    min="0"
                    max="200000"
                    step="1"
                    value={steps}
                    onChange={(e) => {
                      dirty.current = true;
                      setSteps(e.target.value);
                    }}
                  />
                </label>
              </div>
              <button className="button" disabled={busy}>
                {busy ? "Saving…" : "Save check-in"}
              </button>
              {error && (
                <p role="alert">
                  {error}
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      dirty.current = false;
                      baseline.current = JSON.stringify(check);
                      setWater(String(check?.water ?? 0));
                      setSteps(String(check?.steps ?? 0));
                      setError("");
                    }}
                  >
                    Load saved totals
                  </button>
                </p>
              )}
            </form>
          </section>
        </div>
        <aside className="dashboard-aside">
          <section className="kitchen-card">
            <img
              src="/food/market.webp"
              alt="Fresh vegetables in a woven basket"
              width="600"
              height="400"
              loading="lazy"
            />
            <div>
              <span className="eyebrow">In your kitchen</span>
              <h2>Make room for your favorites.</h2>
              <p>
                Save a recipe, plan your shopping, or find an idea for dinner.
              </p>
              <button className="button" onClick={() => navigate("/recipes")}>
                Open recipes <ArrowUpRight size={16} />
              </button>
            </div>
          </section>
          <NutrientOverview data={data} date={date} />
          <section className="card">
            <h2>Your last 7 days</h2>
            <div
              className="calorie-spark"
              role="img"
              aria-label="Recorded calorie intake over the last seven days"
            >
              {calorieDays.map((d) => (
                <div key={d.date}>
                  <span
                    title={`${d.date}: ${d.value === null ? "not logged" : fmt(d.value) + " kcal"}`}
                    style={{
                      height:
                        d.value === null
                          ? 2
                          : Math.max(2, (d.value / max) * 80),
                    }}
                  />
                  <small>{d.date.slice(-2)}</small>
                </div>
              ))}
            </div>
            <details>
              <summary>View recorded values</summary>
              <ul>
                {calorieDays.map((d) => (
                  <li key={d.date}>
                    {d.date}:{" "}
                    {d.value === null ? "Not logged" : `${fmt(d.value)} kcal`}
                  </li>
                ))}
              </ul>
            </details>
            <div className="settings-list">
              <p>
                Workout days
                <strong>
                  {
                    new Set(
                      data.workouts
                        .filter((w) => days.includes(w.date))
                        .map((w) => w.date),
                    ).size
                  }{" "}
                  / 7
                </strong>
              </p>
              <p>
                Latest weight
                <strong>{latest ? `${latest.weight} kg` : "Not logged"}</strong>
              </p>
              <p>
                Completed goals
                <strong>
                  {(data.personalGoals || []).filter((g) => g.completed).length}
                </strong>
              </p>
            </div>
            <button
              className="text-button"
              onClick={() => navigate("/progress")}
            >
              View progress →
            </button>
          </section>
          <section className="card">
            <h2>Recent activity</h2>
            {recent.length ? (
              <ol className="activity-timeline">
                {recent.map((r) => (
                  <li key={r.id}>
                    <span>{r.label}</span>
                    <time dateTime={r.date}>{r.date}</time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">Your first log starts the story.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
