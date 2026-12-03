import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { SimulationKind } from '../types';

export function LessonSimulationStage({ kind }: { kind: SimulationKind }) {
  switch (kind) {
    case 'percentage_vat':
      return <PercentageVatSim />;
    case 'ratio_mixer':
      return <RatioMixerSim />;
    case 'area_floorplan':
      return <AreaFloorplanSim />;
    case 'cylinder_volume':
      return <CylinderVolumeSim />;
    case 'averages_explorer':
      return <AveragesExplorerSim />;
    case 'probability_table':
      return <ProbabilityTableSim />;
  }
}

function PercentageVatSim() {
  const [basePrice, setBasePrice] = useState(240);
  const [discountPct, setDiscountPct] = useState(15);
  const [vatPct, setVatPct] = useState(20);

  const discountAmount = (basePrice * discountPct) / 100;
  const discountedPrice = basePrice - discountAmount;
  const vatAmount = (discountedPrice * vatPct) / 100;
  const finalTotal = discountedPrice + vatAmount;

  const maxBar = Math.max(basePrice, finalTotal, 1);
  const baseNetRatio = (discountedPrice / maxBar) * 100;
  const vatRatio = (vatAmount / maxBar) * 100;
  const savedRatio = (discountAmount / maxBar) * 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Live Price Breakdown</p>
            <h4 className="text-lg font-semibold text-slate-900">
              Discount &amp; VAT Multiplier Stage
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setBasePrice(240);
              setDiscountPct(15);
              setVatPct(20);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Original List Price</span>
              <span className="font-mono tabular-nums font-medium text-slate-900">
                £{basePrice.toFixed(2)}
              </span>
            </div>
            <div className="h-8 w-full bg-slate-200/70 rounded-lg overflow-hidden flex">
              <div
                style={{ width: `${(basePrice / maxBar) * 100}%` }}
                className="bg-slate-400 transition-all duration-150 flex items-center px-3 text-xs font-mono tabular-nums text-white"
              >
                100% Base
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>After {discountPct}% Trade Discount (−£{discountAmount.toFixed(2)})</span>
              <span className="font-mono tabular-nums font-medium text-emerald-700">
                Saved £{discountAmount.toFixed(2)}
              </span>
            </div>
            <div className="h-8 w-full bg-slate-200/70 rounded-lg overflow-hidden flex">
              <div
                style={{ width: `${baseNetRatio}%` }}
                className="bg-sky-600 transition-all duration-150 flex items-center px-3 text-xs font-mono tabular-nums text-white truncate"
              >
                £{discountedPrice.toFixed(2)} Net
              </div>
              {savedRatio > 0 && (
                <div
                  style={{ width: `${savedRatio}%` }}
                  className="bg-emerald-600/20 border-l border-emerald-600/40 transition-all duration-150 flex items-center justify-center text-xs font-mono tabular-nums text-emerald-800 truncate px-1"
                >
                  −{discountPct}%
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Final Checkout (+{vatPct}% VAT)</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                £{finalTotal.toFixed(2)}
              </span>
            </div>
            <div className="h-9 w-full bg-slate-200/70 rounded-lg overflow-hidden flex">
              <div
                style={{ width: `${baseNetRatio}%` }}
                className="bg-sky-600 transition-all duration-150 flex items-center px-3 text-xs font-mono tabular-nums text-white truncate"
              >
                Net £{discountedPrice.toFixed(2)}
              </div>
              {vatRatio > 0 && (
                <div
                  style={{ width: `${vatRatio}%` }}
                  className="bg-amber-600 transition-all duration-150 flex items-center justify-center text-xs font-mono tabular-nums text-white truncate px-1"
                >
                  +£{vatAmount.toFixed(2)}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Discount Multiplier</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              ×{(1 - discountPct / 100).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">VAT Multiplier</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              ×{(1 + vatPct / 100).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Final Total</p>
            <p className="font-mono tabular-nums font-semibold text-sky-700">
              £{finalTotal.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h4 className="text-sm font-semibold text-slate-900">Adjust Parameters</h4>
        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Original Price (£)</span>
            <span className="font-mono tabular-nums">£{basePrice}</span>
          </div>
          <input
            type="range"
            min={40}
            max={600}
            step={10}
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Trade Discount (%)</span>
            <span className="font-mono tabular-nums">{discountPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={discountPct}
            onChange={(e) => setDiscountPct(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>UK VAT Rate (%)</span>
            <span className="font-mono tabular-nums">{vatPct}%</span>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[0, 5, 20].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setVatPct(rate)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  vatPct === rate
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {rate}% VAT
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1 font-mono tabular-nums">
          <p>
            1. £{basePrice} × {(1 - discountPct / 100).toFixed(2)} = £
            {discountedPrice.toFixed(2)}
          </p>
          <p>
            2. £{discountedPrice.toFixed(2)} × {(1 + vatPct / 100).toFixed(2)} = £
            {finalTotal.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}

function RatioMixerSim() {
  const [partA, setPartA] = useState(3);
  const [partB, setPartB] = useState(2);
  const [totalUnits, setTotalUnits] = useState(50);

  const totalParts = partA + partB;
  const onePart = totalUnits / totalParts;
  const amountA = onePart * partA;
  const amountB = onePart * partB;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Proportional Sharing</p>
            <h4 className="text-lg font-semibold text-slate-900">
              Ratio {partA} : {partB} Unit Bar Model
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setPartA(3);
              setPartB(2);
              setTotalUnits(50);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Component A ({partA} parts)</span>
              <span className="font-mono tabular-nums font-semibold text-sky-700">
                {amountA.toFixed(1)} units
              </span>
            </div>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${totalParts}, minmax(0, 1fr))` }}>
              {Array.from({ length: partA }).map((_, idx) => (
                <div
                  key={`a-${idx}`}
                  className="h-11 bg-sky-600 text-white rounded-md flex items-center justify-center text-xs font-mono tabular-nums"
                >
                  {onePart.toFixed(1)}
                </div>
              ))}
              {Array.from({ length: partB }).map((_, idx) => (
                <div
                  key={`a-empty-${idx}`}
                  className="h-11 bg-slate-200/60 rounded-md"
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Component B ({partB} parts)</span>
              <span className="font-mono tabular-nums font-semibold text-amber-700">
                {amountB.toFixed(1)} units
              </span>
            </div>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${totalParts}, minmax(0, 1fr))` }}>
              {Array.from({ length: partA }).map((_, idx) => (
                <div
                  key={`b-empty-${idx}`}
                  className="h-11 bg-slate-200/60 rounded-md"
                />
              ))}
              {Array.from({ length: partB }).map((_, idx) => (
                <div
                  key={`b-${idx}`}
                  className="h-11 bg-amber-600 text-white rounded-md flex items-center justify-center text-xs font-mono tabular-nums"
                >
                  {onePart.toFixed(1)}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Total Parts</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              {partA} + {partB} = {totalParts}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Value of 1 Part</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              {onePart.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Share A / B</p>
            <p className="font-mono tabular-nums font-semibold text-sky-700">
              {((partA / totalParts) * 100).toFixed(0)}% / {((partB / totalParts) * 100).toFixed(0)}%
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h4 className="text-sm font-semibold text-slate-900">Configure Mix Ratio</h4>
        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Parts A</span>
            <span className="font-mono tabular-nums">{partA} parts</span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={partA}
            onChange={(e) => setPartA(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Parts B</span>
            <span className="font-mono tabular-nums">{partB} parts</span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={partB}
            onChange={(e) => setPartB(Number(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Total Batch Quantity (kg or L)</span>
            <span className="font-mono tabular-nums">{totalUnits} units</span>
          </div>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={totalUnits}
            onChange={(e) => setTotalUnits(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1 font-mono tabular-nums">
          <p>1 part = {totalUnits} ÷ {totalParts} = {onePart.toFixed(2)}</p>
          <p>Part A = {partA} × {onePart.toFixed(2)} = {amountA.toFixed(2)}</p>
          <p>Part B = {partB} × {onePart.toFixed(2)} = {amountB.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}

function AreaFloorplanSim() {
  const [outerW, setOuterW] = useState(6);
  const [outerH, setOuterH] = useState(5);
  const [cutW, setCutW] = useState(2);
  const [cutH, setCutH] = useState(2);

  const safeCutW = Math.min(cutW, outerW - 1);
  const safeCutH = Math.min(cutH, outerH - 1);
  const outerArea = outerW * outerH;
  const cutArea = safeCutW * safeCutH;
  const netArea = outerArea - cutArea;
  const perimeter = 2 * (outerW + outerH);
  const packsNeeded = Math.ceil((netArea * 1.1) / 2.5);

  const scale = 32;
  const svgW = outerW * scale;
  const svgH = outerH * scale;
  const cW = safeCutW * scale;
  const cH = safeCutH * scale;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Metric Blueprint Grid (1 square = 1 m²)</p>
            <h4 className="text-lg font-semibold text-slate-900">
              Composite L-Shape Floorplan
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setOuterW(6);
              setOuterH(5);
              setCutW(2);
              setCutH(2);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 flex items-center justify-center overflow-x-auto">
          <svg
            width={svgW + 48}
            height={svgH + 48}
            viewBox={`-24 -24 ${svgW + 48} ${svgH + 48}`}
            className="max-w-full h-auto"
          >
            <defs>
              <pattern id="grid1m" width={scale} height={scale} patternUnits="userSpaceOnUse">
                <path
                  d={`M ${scale} 0 L 0 0 0 ${scale}`}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <path
              d={`M 0 0 H ${svgW - cW} V ${cH} H ${svgW} V ${svgH} H 0 Z`}
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            <path
              d={`M 0 0 H ${svgW - cW} V ${cH} H ${svgW} V ${svgH} H 0 Z`}
              fill="url(#grid1m)"
            />
            {safeCutW > 0 && safeCutH > 0 && (
              <rect
                x={svgW - cW}
                y={0}
                width={cW}
                height={cH}
                fill="#f1f5f9"
                stroke="#94a3b8"
                strokeDasharray="4 4"
                strokeWidth="1.5"
              />
            )}

            <text x={svgW / 2} y={svgH + 18} textAnchor="middle" className="fill-slate-700 text-[11px] font-mono">
              Width: {outerW} m
            </text>
            <text
              x={-12}
              y={svgH / 2}
              textAnchor="middle"
              transform={`rotate(-90 -12 ${svgH / 2})`}
              className="fill-slate-700 text-[11px] font-mono"
            >
              Length: {outerH} m
            </text>
            {safeCutW > 0 && safeCutH > 0 && (
              <text
                x={svgW - cW / 2}
                y={cH / 2 + 4}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-mono"
              >
                −{cutArea} m²
              </text>
            )}
          </svg>
        </div>

        <div className="pt-2 grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Net Floor Area</p>
            <p className="font-mono tabular-nums font-semibold text-sky-700">
              {netArea} m²
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Outer Perimeter</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              {perimeter} m
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">2.5m² Packs (+10% waste)</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              {packsNeeded} packs
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h4 className="text-sm font-semibold text-slate-900">Room Dimensions</h4>
        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Total Width (m)</span>
            <span className="font-mono tabular-nums">{outerW} m</span>
          </div>
          <input
            type="range"
            min={3}
            max={9}
            value={outerW}
            onChange={(e) => setOuterW(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Total Length (m)</span>
            <span className="font-mono tabular-nums">{outerH} m</span>
          </div>
          <input
            type="range"
            min={3}
            max={8}
            value={outerH}
            onChange={(e) => setOuterH(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Cutout Width (m)</span>
            <span className="font-mono tabular-nums">{safeCutW} m</span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(1, outerW - 1)}
            value={safeCutW}
            onChange={(e) => setCutW(Number(e.target.value))}
            className="w-full accent-slate-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Cutout Depth (m)</span>
            <span className="font-mono tabular-nums">{safeCutH} m</span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(1, outerH - 1)}
            value={safeCutH}
            onChange={(e) => setCutH(Number(e.target.value))}
            className="w-full accent-slate-600 cursor-pointer"
          />
        </label>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1 font-mono tabular-nums">
          <p>Outer Box: {outerW} × {outerH} = {outerArea} m²</p>
          <p>Cutout: {safeCutW} × {safeCutH} = {cutArea} m²</p>
          <p>Floor Area: {outerArea} − {cutArea} = {netArea} m²</p>
        </div>
      </div>
    </div>
  );
}

function CylinderVolumeSim() {
  const [radius, setRadius] = useState(20);
  const [height, setHeight] = useState(50);

  const pi = 3.14;
  const circleArea = pi * radius * radius;
  const volumeCm3 = circleArea * height;
  const litres = volumeCm3 / 1000;

  const rx = Math.max(24, Math.min(82, radius * 2.1));
  const bodyH = Math.max(40, Math.min(150, height * 1.8));
  const topY = 34;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">3D Cross-Section &amp; Capacity</p>
            <h4 className="text-lg font-semibold text-slate-900">
              Cylindrical Drum Volume (π ≈ 3.14)
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setRadius(20);
              setHeight(50);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 flex items-center justify-center">
          <svg width="260" height="230" viewBox="0 0 260 230">
            <ellipse
              cx={130}
              cy={topY + bodyH}
              rx={rx}
              ry={16}
              fill="#bae6fd"
              stroke="#0284c7"
              strokeWidth="2"
            />
            <rect
              x={130 - rx}
              y={topY}
              width={rx * 2}
              height={bodyH}
              fill="#e0f2fe"
            />
            <line
              x1={130 - rx}
              y1={topY}
              x2={130 - rx}
              y2={topY + bodyH}
              stroke="#0284c7"
              strokeWidth="2"
            />
            <line
              x1={130 + rx}
              y1={topY}
              x2={130 + rx}
              y2={topY + bodyH}
              stroke="#0284c7"
              strokeWidth="2"
            />
            <ellipse
              cx={130}
              cy={topY}
              rx={rx}
              ry={16}
              fill="#f0f9ff"
              stroke="#0284c7"
              strokeWidth="2"
            />
            <line
              x1={130}
              y1={topY}
              x2={130 + rx}
              y2={topY}
              stroke="#0f172a"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <text
              x={130 + rx / 2}
              y={topY - 6}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-mono"
            >
              r={radius}cm
            </text>
            <text
              x={130 + rx + 12}
              y={topY + bodyH / 2}
              className="fill-slate-800 text-[11px] font-mono"
            >
              h={height}cm
            </text>
          </svg>
        </div>

        <div className="pt-2 grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Base Circle Area</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              {circleArea.toLocaleString()} cm²
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Volume (cm³)</p>
            <p className="font-mono tabular-nums font-semibold text-sky-700">
              {volumeCm3.toLocaleString()} cm³
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Capacity (Litres)</p>
            <p className="font-mono tabular-nums font-semibold text-emerald-700">
              {litres.toFixed(2)} L
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h4 className="text-sm font-semibold text-slate-900">Cylinder Dimensions</h4>
        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Radius (cm)</span>
            <span className="font-mono tabular-nums">{radius} cm</span>
          </div>
          <input
            type="range"
            min={5}
            max={35}
            step={1}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Height (cm)</span>
            <span className="font-mono tabular-nums">{height} cm</span>
          </div>
          <input
            type="range"
            min={15}
            max={80}
            step={5}
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1 font-mono tabular-nums">
          <p>Area = 3.14 × {radius}² = {circleArea.toFixed(1)} cm²</p>
          <p>V = {circleArea.toFixed(1)} × {height} = {volumeCm3.toLocaleString()} cm³</p>
          <p>Litres = {volumeCm3.toLocaleString()} ÷ 1,000 = {litres.toFixed(2)} L</p>
        </div>
      </div>
    </div>
  );
}

function AveragesExplorerSim() {
  const [values, setValues] = useState<number[]>([18, 22, 22, 24, 34]);

  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const median = sorted[Math.floor(sorted.length / 2)];
  const range = sorted[sorted.length - 1] - sorted[0];

  const freqMap: Record<number, number> = {};
  values.forEach((v) => {
    freqMap[v] = (freqMap[v] || 0) + 1;
  });
  const maxFreq = Math.max(...Object.values(freqMap));
  const modes = Object.keys(freqMap)
    .filter((k) => freqMap[Number(k)] === maxFreq && maxFreq > 1)
    .map(Number);

  const updatePoint = (idx: number, nextVal: number) => {
    setValues((prev) => prev.map((v, i) => (i === idx ? nextVal : v)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Outlier Sensitivity Plot</p>
            <h4 className="text-lg font-semibold text-slate-900">
              Mean vs Median Distribution
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setValues([18, 22, 22, 24, 95])}
              className="px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap"
            >
              Inject £95k Outlier
            </button>
            <button
              type="button"
              onClick={() => setValues([18, 22, 22, 24, 34])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          {values.map((val, idx) => (
            <div key={idx} className="grid grid-cols-12 items-center gap-3">
              <span className="col-span-2 text-xs text-slate-500 font-mono">
                Staff #{idx + 1}
              </span>
              <div className="col-span-8 bg-slate-100 h-6 rounded-md overflow-hidden">
                <div
                  style={{ width: `${Math.min(100, val)}%` }}
                  className={`h-full transition-all duration-150 ${
                    val > 60 ? 'bg-amber-600' : 'bg-sky-600'
                  }`}
                />
              </div>
              <span className="col-span-2 text-right font-mono tabular-nums text-xs font-semibold text-slate-800">
                £{val}k
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Mean</p>
            <p className="font-mono tabular-nums font-semibold text-sky-700">
              £{mean.toFixed(1)}k
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Median</p>
            <p className="font-mono tabular-nums font-semibold text-emerald-700">
              £{median}k
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Mode</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              {modes.length > 0 ? modes.map((m) => `£${m}k`).join(', ') : 'None'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Range</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900">
              £{range}k
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h4 className="text-sm font-semibold text-slate-900">Edit Salary Values (£k)</h4>
        {values.map((val, idx) => (
          <label key={idx} className="block space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Staff #{idx + 1}</span>
              <span className="font-mono tabular-nums">£{val}k</span>
            </div>
            <input
              type="range"
              min={12}
              max={100}
              step={1}
              value={val}
              onChange={(e) => updatePoint(idx, Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function ProbabilityTableSim() {
  const [trainOnTime, setTrainOnTime] = useState(16);
  const [trainLate, setTrainLate] = useState(12);
  const [busOnTime, setBusOnTime] = useState(40);
  const [busLate, setBusLate] = useState(12);

  const trainTotal = trainOnTime + trainLate;
  const busTotal = busOnTime + busLate;
  const totalCommuters = trainTotal + busTotal;
  const pTrainLate = totalCommuters > 0 ? trainLate / totalCommuters : 0;
  const pOnTime = totalCommuters > 0 ? (trainOnTime + busOnTime) / totalCommuters : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Two-Way Contingency Matrix</p>
            <h4 className="text-lg font-semibold text-slate-900">
              Commuter Punctuality &amp; Probability Scale
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setTrainOnTime(16);
              setTrainLate(12);
              setBusOnTime(40);
              setBusLate(12);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-medium">Mode</th>
                <th className="py-2.5 px-4 font-medium text-right">On Time</th>
                <th className="py-2.5 px-4 font-medium text-right">Late</th>
                <th className="py-2.5 px-4 font-medium text-right">Row Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              <tr>
                <td className="py-2.5 px-4 font-sans font-medium text-slate-900">Train</td>
                <td className="py-2.5 px-4 text-right">{trainOnTime}</td>
                <td className="py-2.5 px-4 text-right text-amber-700 font-semibold">{trainLate}</td>
                <td className="py-2.5 px-4 text-right font-semibold">{trainTotal}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-sans font-medium text-slate-900">Bus</td>
                <td className="py-2.5 px-4 text-right">{busOnTime}</td>
                <td className="py-2.5 px-4 text-right">{busLate}</td>
                <td className="py-2.5 px-4 text-right font-semibold">{busTotal}</td>
              </tr>
              <tr className="bg-slate-50 font-semibold">
                <td className="py-2.5 px-4 font-sans">Grand Total</td>
                <td className="py-2.5 px-4 text-right">{trainOnTime + busOnTime}</td>
                <td className="py-2.5 px-4 text-right">{trainLate + busLate}</td>
                <td className="py-2.5 px-4 text-right text-sky-700">{totalCommuters}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-600">
            <span>Probability Scale (0 = Impossible, 1 = Certain)</span>
            <span className="font-mono tabular-nums font-semibold text-sky-700">
              P(Train &amp; Late) = {trainLate}/{totalCommuters} = {pTrainLate.toFixed(2)} (
              {(pTrainLate * 100).toFixed(1)}%)
            </span>
          </div>
          <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              style={{ width: `${pTrainLate * 100}%` }}
              className="h-full bg-amber-600 transition-all duration-150"
            />
          </div>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            P(Any On Time) = {trainOnTime + busOnTime}/{totalCommuters} = {(pOnTime * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h4 className="text-sm font-semibold text-slate-900">Adjust Survey Counts</h4>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Train On Time</span>
            <span className="font-mono tabular-nums">{trainOnTime}</span>
          </div>
          <input
            type="range"
            min={2}
            max={60}
            value={trainOnTime}
            onChange={(e) => setTrainOnTime(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Train Late</span>
            <span className="font-mono tabular-nums">{trainLate}</span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            value={trainLate}
            onChange={(e) => setTrainLate(Number(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Bus On Time</span>
            <span className="font-mono tabular-nums">{busOnTime}</span>
          </div>
          <input
            type="range"
            min={5}
            max={60}
            value={busOnTime}
            onChange={(e) => setBusOnTime(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Bus Late</span>
            <span className="font-mono tabular-nums">{busLate}</span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            value={busLate}
            onChange={(e) => setBusLate(Number(e.target.value))}
            className="w-full accent-slate-600 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}
