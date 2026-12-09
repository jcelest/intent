"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap, MapLayerMouseEvent } from "maplibre-gl";
import {
  B2B_DEMO_RESULT_LIMIT,
  getB2BDemoResults,
  type B2BDemoOpportunity,
  type B2BDemoRegion,
  type B2BDemoTrade,
} from "@/lib/b2b-opportunity-demo";

const TRADE_OPTIONS: Array<{ value: B2BDemoTrade; label: string }> = [
  { value: "all", label: "All trades" },
  { value: "hvac", label: "HVAC" },
  { value: "plumbing", label: "Plumbing" },
  { value: "roofing", label: "Roofing" },
  { value: "electrical", label: "Electrical" },
];

const REGION_OPTIONS: Array<{ value: B2BDemoRegion; label: string }> = [
  { value: "all", label: "All Florida" },
  { value: "central", label: "Central Florida" },
  { value: "gulf", label: "Gulf Coast" },
  { value: "south", label: "South Florida" },
  { value: "north", label: "North Florida" },
];

const TRADE_COLORS: Record<Exclude<B2BDemoTrade, "all">, string> = {
  hvac: "#22d3ee",
  plumbing: "#38bdf8",
  roofing: "#f59e0b",
  electrical: "#a78bfa",
};

function featureCollection(records: B2BDemoOpportunity[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: records.map((record) => ({
      type: "Feature",
      id: record.id,
      geometry: { type: "Point", coordinates: record.coordinates },
      properties: { id: record.id, trade: record.trade, color: TRADE_COLORS[record.trade] },
    })),
  };
}

export function B2BOpportunityDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [trade, setTrade] = useState<B2BDemoTrade>("all");
  const [region, setRegion] = useState<B2BDemoRegion>("all");
  const { results, total, limited } = useMemo(() => getB2BDemoResults(trade, region), [trade, region]);
  const [selectedId, setSelectedId] = useState(results[0]?.id || "");
  const selected = results.find((record) => record.id === selectedId) || results[0] || null;

  useEffect(() => {
    if (results.some((record) => record.id === selectedId)) return;
    setSelectedId(results[0]?.id || "");
  }, [results, selectedId]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let disposed = false;
    import("maplibre-gl").then((maplibre) => {
      if (disposed || !containerRef.current) return;
      const map = new maplibre.Map({
        container: containerRef.current,
        style: "https://tiles.openfreemap.org/styles/dark",
        center: [-82.05, 27.8],
        zoom: 5.2,
        minZoom: 4.4,
        maxZoom: 12,
        attributionControl: {},
        cooperativeGestures: true,
      });
      mapRef.current = map;
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), "bottom-right");
      map.on("load", () => {
        if (disposed) return;
        map.addSource("b2b-demo-opportunities", {
          type: "geojson",
          data: featureCollection(getB2BDemoResults("all", "all").results),
        });
        map.addLayer({
          id: "b2b-demo-halo",
          type: "circle",
          source: "b2b-demo-opportunities",
          paint: {
            "circle-radius": 15,
            "circle-color": ["get", "color"],
            "circle-opacity": 0.14,
            "circle-blur": 0.45,
          },
        });
        map.addLayer({
          id: "b2b-demo-points",
          type: "circle",
          source: "b2b-demo-opportunities",
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 5, 5.5, 10, 9],
            "circle-color": ["get", "color"],
            "circle-opacity": 0.95,
            "circle-stroke-color": "#020617",
            "circle-stroke-width": 2,
          },
        });
        map.on("mouseenter", "b2b-demo-points", () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", "b2b-demo-points", () => { map.getCanvas().style.cursor = ""; });
        map.on("click", "b2b-demo-points", (event: MapLayerMouseEvent) => {
          const id = String(event.features?.[0]?.properties?.id || "");
          if (id) setSelectedId(id);
        });
        setMapReady(true);
      });
    });
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) return;
    (map.getSource("b2b-demo-opportunities") as GeoJSONSource | undefined)?.setData(featureCollection(results));
  }, [mapReady, results]);

  function selectRecord(record: B2BDemoOpportunity) {
    setSelectedId(record.id);
    mapRef.current?.flyTo({ center: record.coordinates, zoom: 8.1, duration: 850 });
  }

  return (
    <section aria-labelledby="opportunity-demo-heading" className="border-y border-border bg-[#03070b] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">Opportunity Intelligence preview</p>
            <h2 id="opportunity-demo-heading" className="mt-4 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              See where commercial opportunities can take shape.
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-7 text-slate-300 lg:justify-self-end lg:text-lg lg:leading-8">
            Explore a simplified view of how Intent organizes buyer type, trade, geography, and timing into a focused commercial account strategy.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-black/50 shadow-[0_28px_90px_rgba(0,0,0,0.45)]">
          <div className="flex flex-col gap-4 border-b border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-400">
                <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Trade</span>
                <select value={trade} onChange={(event) => setTrade(event.target.value as B2BDemoTrade)} className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0b1117] px-3 text-sm text-white outline-none transition focus:border-accent/60 sm:w-44">
                  {TRADE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
              <label className="text-xs font-medium text-slate-400">
                <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Region</span>
                <select value={region} onChange={(event) => setRegion(event.target.value as B2BDemoRegion)} className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0b1117] px-3 text-sm text-white outline-none transition focus:border-accent/60 sm:w-48">
                  {REGION_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
              Showing {results.length} of {total} matching sample records
            </div>
          </div>

          <div className="grid min-h-[520px] lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.75fr)]">
            <div className="relative min-h-[420px] border-b border-white/10 lg:min-h-[560px] lg:border-b-0 lg:border-r">
              <div ref={containerRef} className="absolute inset-0" aria-label="Interactive Florida commercial opportunity demonstration map" />
              {!mapReady ? <div className="absolute inset-0 grid place-items-center bg-[#071017] text-sm text-slate-400">Loading opportunity map…</div> : null}
              <div className="pointer-events-none absolute left-4 top-4 rounded-md border border-white/10 bg-black/75 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.15em] text-slate-300 backdrop-blur">
                Illustrative public preview
              </div>
              {selected ? (
                <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/10 bg-[#060a0e]/95 p-4 shadow-2xl backdrop-blur lg:left-auto lg:max-w-sm">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wider">
                    <span className="rounded-full px-2 py-1 text-slate-950" style={{ backgroundColor: TRADE_COLORS[selected.trade] }}>{selected.trade}</span>
                    <span className="text-slate-400">{selected.opportunityType}</span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-white">{selected.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{selected.city} · {selected.county}</p>
                  <p className="mt-3 text-xs leading-5 text-slate-300">{selected.summary}</p>
                </div>
              ) : null}
            </div>

            <div className="bg-[#070b0f] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">Focused opportunity set</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">Sample records</h3>
                </div>
                <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-slate-400">Max {B2B_DEMO_RESULT_LIMIT}</span>
              </div>
              <div className="mt-4 space-y-2">
                {results.map((record) => (
                  <button key={record.id} type="button" onClick={() => selectRecord(record)} className={`w-full rounded-xl border p-3 text-left transition ${selected?.id === record.id ? "border-accent/45 bg-accent/[0.08]" : "border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.045]"}`}>
                    <div className="flex items-start gap-3">
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_10px_currentColor]" style={{ backgroundColor: TRADE_COLORS[record.trade], color: TRADE_COLORS[record.trade] }} />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold leading-5 text-white">{record.title}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-400">{record.buyerType} · {record.city}</span>
                        <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-wider text-slate-500">{record.timing}</span>
                      </span>
                    </div>
                  </button>
                ))}
                {!results.length ? <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">No sample records match these filters.</div> : null}
              </div>
            </div>
          </div>

          <div className="border-t border-amber-300/15 bg-amber-300/[0.045] px-4 py-4 text-xs leading-5 text-amber-100/75 sm:px-5">
            <strong className="font-semibold text-amber-100">Limited demonstration:</strong> This public preview intentionally displays no more than {B2B_DEMO_RESULT_LIMIT} illustrative records at a time. It does not show the full Opportunity Intelligence database, private buyer research, live client lists, or guaranteed opportunities.{limited ? ` ${total - results.length} additional matching sample records are intentionally hidden.` : ""}
          </div>
        </div>
      </div>
    </section>
  );
}
