"use client";

import React, { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

interface BarcodeSvgProps {
  value: string;
  height?: number;
  width?: number;
  fontSize?: number;
  className?: string;
}

export function BarcodeSvg({
  value,
  height = 46,
  width = 1.6,
  fontSize = 12,
  className = "",
}: BarcodeSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !value) return;

    const clean = value.trim();
    if (!clean) return;

    try {
      const isEan13 = /^\d{13}$/.test(clean);
      JsBarcode(svg, clean, {
        format: isEan13 ? "EAN13" : "CODE128",
        width,
        height,
        displayValue: true,
        fontSize,
        margin: 4,
        background: "#ffffff",
        lineColor: "#0f172a",
      });
    } catch {
      try {
        JsBarcode(svg, clean, {
          format: "CODE128",
          width,
          height,
          displayValue: true,
          fontSize,
          margin: 4,
          background: "#ffffff",
          lineColor: "#0f172a",
        });
      } catch {
        // Ignore unrenderable strings
      }
    }
  }, [value, height, width, fontSize]);

  if (!value) {
    return (
      <div className="text-xs text-[var(--muted)] italic py-2">Barkod yok</div>
    );
  }

  return <svg ref={svgRef} className={className} />;
}

