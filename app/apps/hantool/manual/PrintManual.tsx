"use client";

export function PrintManual() {
  return <button type="button" onClick={() => window.print()}>인쇄</button>;
}
