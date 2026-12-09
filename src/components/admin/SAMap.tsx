"use client";

import { useState } from "react";
import type { Visitor } from "@/lib/admin/live";

/**
 * South Africa, drawn from longitude/latitude points (simplified border, Lesotho and Eswatini marked).
 * Each city with visitors gets one bubble; bigger bubble = more people there right now.
 */
const border: [number, number][] = [
  [16.45, -28.63],
  [16.87, -29.25],
  [17.27, -30.32],
  [17.75, -31.2],
  [18.3, -32.09],
  [18.33, -32.6],
  [17.88, -32.85],
  [18.02, -33.05],
  [18.15, -33.35],
  [18.43, -33.75],
  [18.47, -33.92],
  [18.35, -34.1],
  [18.49, -34.36],
  [18.48, -34.1],
  [18.85, -34.15],
  [18.83, -34.39],
  [19.24, -34.42],
  [19.35, -34.62],
  [20.0, -34.83],
  [20.5, -34.48],
  [20.85, -34.45],
  [21.4, -34.38],
  [22.15, -34.18],
  [22.6, -34.0],
  [23.05, -34.08],
  [23.37, -34.07],
  [24.3, -34.1],
  [24.84, -34.21],
  [24.92, -34.05],
  [25.6, -33.96],
  [25.7, -34.03],
  [26.3, -33.76],
  [26.89, -33.6],
  [27.4, -33.28],
  [27.91, -33.02],
  [28.5, -32.6],
  [29.15, -31.98],
  [29.54, -31.63],
  [30.23, -31.05],
  [30.6, -30.5],
  [31.03, -29.86],
  [31.4, -29.4],
  [31.8, -28.95],
  [32.04, -28.8],
  [32.42, -28.5],
  [32.6, -27.8],
  [32.89, -26.86],
  // around Eswatini
  [32.13, -26.84],
  [31.95, -27.3],
  [31.2, -27.32],
  [30.8, -26.85],
  [30.78, -26.3],
  [31.1, -25.98],
  [31.4, -25.75],
  [31.97, -25.95],
  // Kruger and the Limpopo
  [31.97, -25.4],
  [31.98, -24.6],
  [31.8, -23.9],
  [31.55, -23.2],
  [31.3, -22.42],
  [30.8, -22.3],
  [30.0, -22.25],
  [29.37, -22.19],
  [29.0, -22.32],
  [28.35, -22.6],
  [27.9, -22.95],
  [27.35, -23.45],
  [26.85, -24.25],
  [26.5, -24.4],
  [25.95, -24.75],
  [25.85, -25.3],
  [25.57, -25.65],
  // Botswana and the Kgalagadi
  [24.5, -25.75],
  [23.7, -25.45],
  [22.7, -25.9],
  [22.0, -26.3],
  [21.0, -26.85],
  [20.62, -26.85],
  [20.4, -26.1],
  [20.0, -24.77],
  // Namibia and the Orange River
  [20.0, -28.4],
  [19.5, -28.6],
  [19.0, -28.9],
  [18.2, -28.88],
  [17.6, -28.75],
  [17.4, -28.3],
  [17.05, -28.05],
  [16.75, -28.3],
];
const lesotho: [number, number][] = [
  [27.01, -29.62],
  [27.45, -29.05],
  [27.75, -28.9],
  [28.15, -28.7],
  [28.65, -28.57],
  [29.05, -28.95],
  [29.45, -29.35],
  [29.3, -29.85],
  [29.0, -30.2],
  [28.4, -30.15],
  [28.05, -30.65],
  [27.5, -30.4],
  [27.2, -30.05],
];
const eswatini: [number, number][] = [
  [31.97, -25.95],
  [31.4, -25.75],
  [31.1, -25.98],
  [30.78, -26.3],
  [30.8, -26.85],
  [31.2, -27.32],
  [31.95, -27.3],
  [32.13, -26.84],
];
const provinces = [
  { n: "Western Cape", lon: 20.6, lat: -33.25 },
  { n: "Northern Cape", lon: 21.3, lat: -29.6 },
  { n: "Eastern Cape", lon: 26.3, lat: -32.25 },
  { n: "Free State", lon: 26.2, lat: -28.55 },
  { n: "KwaZulu-Natal", lon: 30.2, lat: -28.7 },
  { n: "North West", lon: 25.0, lat: -26.55 },
  { n: "Limpopo", lon: 29.2, lat: -23.65 },
  { n: "Mpumalanga", lon: 30.1, lat: -25.2 },
];

// simple projection: longitude squeezed by cos(29°) so the country keeps its shape
const LON0 = 16.1,
  LON1 = 33.3,
  LAT0 = -21.8,
  LAT1 = -35.1,
  K = Math.cos((29 * Math.PI) / 180);
const W = 620;
const H = Math.round((W * (LAT0 - LAT1)) / ((LON1 - LON0) * K));
const px = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const py = (lat: number) => ((LAT0 - lat) / (LAT0 - LAT1)) * H;
const path = (pts: [number, number][]) =>
  pts
    .map(
      ([lo, la], i) =>
        `${i ? "L" : "M"}${px(lo).toFixed(1)} ${py(la).toFixed(1)}`,
    )
    .join("") + "Z";

type Spot = {
  city: string;
  province?: string;
  lat: number;
  lon: number;
  list: Visitor[];
  latest: number;
};

export default function SAMap({ visitors }: { visitors: Visitor[] }) {
  const [active, setActive] = useState<string | null>(null);

  const spots = Object.values(
    visitors.reduce<Record<string, Spot>>((m, v) => {
      if (v.lat === undefined || v.lon === undefined || !v.city) return m;
      m[v.city] ??= {
        city: v.city,
        province: v.province,
        lat: v.lat,
        lon: v.lon,
        list: [],
        latest: 0,
      };
      m[v.city].list.push(v);
      m[v.city].latest = Math.max(m[v.city].latest, v.seen);
      return m;
    }, {}),
  ).sort((a, b) => b.list.length - a.list.length);
  const shown = spots.find((s) => s.city === active);

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label={`Map: ${spots.map((s) => `${s.city} ${s.list.length}`).join(", ")}`}
        onClick={() => setActive(null)}
      >
        <path
          d={path(border)}
          className="fill-[#eef1f6] stroke-[#cfd6e2] dark:fill-white/[0.05] dark:stroke-white/15"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d={path(lesotho)}
          className="fill-surface stroke-[#cfd6e2] dark:stroke-white/15"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d={path(eswatini)}
          className="fill-none stroke-[#cfd6e2] dark:stroke-white/15"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        {provinces.map((p) => (
          <text
            key={p.n}
            x={px(p.lon)}
            y={py(p.lat)}
            textAnchor="middle"
            className="fill-[#9aa3b2] dark:fill-white/25"
            style={{ fontSize: 10, letterSpacing: "0.08em", fontWeight: 600 }}
          >
            {p.n.toUpperCase()}
          </text>
        ))}

        {spots
          .slice()
          .reverse()
          .map((s) => {
            const n = s.list.length;
            const r = 7 + Math.sqrt(n) * 6;
            const hot = s.list.some((v) => v.stage !== "browsing");
            const bought = s.list.some((v) => v.stage === "purchased");
            const on = active === s.city;
            return (
              <g
                key={s.city}
                transform={`translate(${px(s.lon)} ${py(s.lat)})`}
                className="cursor-pointer"
                onClick={(e) => (
                  e.stopPropagation(),
                  setActive(on ? null : s.city)
                )}
                onMouseEnter={() => setActive(s.city)}
              >
                {/* a ripple each time someone new shows up here */}
                <circle key={s.latest} r={r} className="map-ping fill-blue" />
                <circle
                  r={r}
                  className={`fill-blue ${on ? "opacity-30" : "opacity-[0.16]"} transition-opacity`}
                />
                <circle
                  r={Math.max(5, r * 0.55)}
                  className="fill-blue"
                  stroke="white"
                  strokeWidth="2"
                />
                {bought ? (
                  <circle
                    cx={r * 0.62}
                    cy={-r * 0.62}
                    r="4.5"
                    fill="#16a34a"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                ) : hot ? (
                  <circle
                    cx={r * 0.62}
                    cy={-r * 0.62}
                    r="4.5"
                    fill="#f5a524"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                ) : null}
                {n > 1 && (
                  <text
                    textAnchor="middle"
                    dy="0.35em"
                    fill="white"
                    style={{ fontSize: 11, fontWeight: 700 }}
                  >
                    {n}
                  </text>
                )}
              </g>
            );
          })}
      </svg>

      {shown && (
        <div
          className="admin-fade pointer-events-none absolute z-10 w-[190px] -translate-x-1/2 rounded-xl bg-white p-3 text-[12.5px] shadow-[0_0_0_1px_var(--line),0_10px_28px_rgba(0,0,0,0.14)]"
          style={{
            left: `${Math.min(84, Math.max(16, (px(shown.lon) / W) * 100))}%`,
            top: `${(py(shown.lat) / H) * 100 + 5}%`,
          }}
        >
          <p className="text-[14px] font-semibold">{shown.city}</p>
          <p className="mb-2 text-muted">{shown.province}</p>
          {(
            [
              ["browsing", "Browsing"],
              ["cart", "Has a cart"],
              ["checkout", "Checking out"],
              ["purchased", "Just bought"],
            ] as const
          ).map(([k, l]) => {
            const c = shown.list.filter((v) => v.stage === k).length;
            return c ? (
              <p key={k} className="flex justify-between">
                <span>{l}</span>
                <span className="font-semibold">{c}</span>
              </p>
            ) : null;
          })}
          <p className="mt-1.5 border-t border-line pt-1.5 text-muted">
            {shown.list.filter((v) => v.device === "Phone").length} of{" "}
            {shown.list.length} on a phone
          </p>
        </div>
      )}
    </div>
  );
}
