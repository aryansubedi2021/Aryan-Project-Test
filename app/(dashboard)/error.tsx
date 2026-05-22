"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        border: "1px solid #fecaca",
        background: "#fef2f2",
        borderRadius: 8,
        padding: 20,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h2 style={{ fontSize: 18, fontWeight: 600, color: "#991b1b", marginBottom: 8 }}>
        Failed to load this page
      </h2>
      <p style={{ fontSize: 14, color: "#b91c1c", marginBottom: 12 }}>
        {error.message || "Something went wrong."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        style={{
          padding: "6px 12px",
          marginRight: 8,
          background: "#dc2626",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        Try again
      </button>
      <a href="/" style={{ fontSize: 14, color: "#dc2626" }}>
        Back to dashboard
      </a>
    </div>
  );
}
