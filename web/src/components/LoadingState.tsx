export function LoadingState({ message = "Loading…" }: { message?: string }) {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center gap-4"
      style={{ background: "var(--bg-page)" }}
    >
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="block w-2 h-2 rounded-full"
            style={{
              background: "var(--accent)",
              animation: `pulseDot 1.2s ease ${i * 0.18}s infinite`,
            }}
          />
        ))}
      </div>
      <p
        className="text-xs font-medium uppercase tracking-widest"
        style={{ color: "var(--text-muted)" }}
      >
        {message}
      </p>
    </main>
  );
}
