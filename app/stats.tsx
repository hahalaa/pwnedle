"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { zoneToday } from "../lib/days";
import { highlights, savedGames, stats } from "../lib/stats";
import { enter, FADE, GROW_X } from "./enter";
import { NavLabel } from "./nav-label";
import { tierColor } from "./round";

// R17: worked out from this browser's saved games each time the modal opens.
export function Stats() {
  const ref = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<{ s: ReturnType<typeof stats>; h: ReturnType<typeof highlights>; today: string } | null>(null);

  // T85: only the first opening that shows them animates.
  useLayoutEffect(() => {
    enter(ref.current!, "dialog [data-tier]", GROW_X, 400, 30);
    enter(ref.current!, "dialog [data-row]", FADE, 200, 40);
  }, [data]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          // Local date, matching the puzzle dates the player was served (R2).
          const games = savedGames();
          const today = zoneToday();
          setData({ s: stats(games, today), h: highlights(games), today });
          ref.current?.showModal();
        }}
        aria-label="stats"
        className="tap text-sm text-ash underline underline-offset-4 hover:text-bone focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bone"
      >
        <NavLabel text="stats">
          <path d="M3.5 20.5h17M5.5 20.5v-9h3v9M10.5 20.5v-17h3v17M15.5 20.5v-6h3v6" />
        </NavLabel>
      </button>
      <dialog
        closedby="any"
        ref={ref}
        aria-labelledby="stats-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col border border-line bg-void p-4 text-bone backdrop:bg-void/80 open:flex sm:p-6"
      >
        {/* Only the stats scroll when the dialog is taller than the screen, so Close stays in view. */}
        {/* The gutter and padding keep the counts and tier names clear of the scrollbar, including overlay ones. */}
        <div className="min-h-0 overflow-y-auto pr-4 [scrollbar-gutter:stable] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bone">{data && <StatsBody {...data} onPick={() => ref.current?.close()} />}</div>
        <form method="dialog" className="mt-4 sm:mt-6">
          <button
            type="submit"
            className="bg-signal px-6 py-3 font-semibold text-void enabled:hover:brightness-110 enabled:active:brightness-90 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-bone"
          >
            Close
          </button>
        </form>
      </dialog>
    </>
  );
}

export function StatsBody({ s, h, today, onPick }: { s: ReturnType<typeof stats>; h?: ReturnType<typeof highlights>; today?: string; onPick?: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <h2 id="stats-title" className="border-b border-line pb-3 text-lg">
        stats
      </h2>
      <dl className="grid grid-cols-3 gap-x-4 gap-y-4">
        {(
          [
            ["played", s.played],
            ["average", s.average],
            ["best", s.best],
            ["streak", s.current],
            ["max streak", s.max],
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-xs text-ash">{label}</dt>
            <dd className="text-3xl">{n}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <h3 className="text-xs text-ash">tiers</h3>
        <TierBars tiers={s.tiers} />
      </div>
      {/* D57: each day links to its puzzle, which opens on the end screen. Today is only played from the home page. */}
      {h &&
        (
          [
            ["best days", h.best],
            ["worst days", h.worst],
          ] as const
        ).map(
          ([label, days]) =>
            days.length > 0 && (
              <div key={label} className="flex flex-col gap-2">
                <h3 className="text-xs text-ash">{label}</h3>
                <ol className="divide-y divide-line border-y border-line text-sm">
                  {days.map((d) => (
                    <li key={d.date} data-row>
                      <Link
                        href={d.date === today ? "/" : `/archive/${d.number}`}
                        onClick={onPick}
                        className="group flex min-h-11 items-center justify-between gap-3 px-3 hover:bg-line focus-visible:outline-1 focus-visible:outline-bone"
                      >
                        <span>
                          #{d.number} <span className="text-ash group-hover:text-bone">{d.date}</span>
                        </span>
                        <span className="flex items-center gap-3">
                          {d.total}
                          <span className="w-24 text-right" style={{ color: tierColor(d.tier) }}>
                            {d.tier.toLowerCase()}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            ),
        )}
      {h && (
        <dl className="flex flex-col gap-3 text-sm">
          {(
            [
              ["best guess", h.guess],
              ["worst miss", h.miss],
            ] as const
          ).map(([label, r]) => (
            <div key={label} data-row className="flex flex-col-reverse gap-1">
              <dt className="text-xs text-ash">{label}</dt>
              {/* Results saved before T81 have no password, so they show its place in the puzzle. */}
              <dd className="break-all">
                {r.password ?? `password ${r.index + 1}`}{" "}
                <span className="text-ash">
                  #{r.number} · {r.text}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {/* R18: archive games are saved but left out of these numbers. */}
      <p className="text-xs text-ash">Archive games don&apos;t count towards stats.</p>
    </div>
  );
}

// R25: each bar is labelled with its tier name. Also used by the end screen's "how everyone did" (T64).
export function TierBars({ tiers, unit = "" }: { tiers: readonly (readonly [string, number])[]; unit?: string }) {
  const most = Math.max(1, ...tiers.map(([, n]) => n));
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {tiers.map(([t, n]) => (
        <li key={t} className="grid grid-cols-[7rem_1fr] items-center gap-3" style={{ color: tierColor(t) }}>
          <span>{t.toLowerCase()}</span>
          <span className="flex items-center gap-2">
            <span data-tier className="h-3 origin-left bg-current" style={{ width: `${(n / most) * 100}%` }} />
            <span className="text-bone">
              {n}
              {unit}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
