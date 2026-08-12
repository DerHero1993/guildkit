export function Flash({
  saved,
  tested,
  error,
}: {
  saved?: string;
  tested?: string;
  error?: string;
}) {
  if (error) {
    return (
      <p className="mt-3 rounded-lg border border-red-900 bg-red-950/40 px-3 py-2 text-sm text-red-300">
        {decodeURIComponent(error.replaceAll("+", " "))}
      </p>
    );
  }
  if (tested) {
    return (
      <p className="mt-3 rounded-lg border border-sky-800 bg-sky-950/40 px-3 py-2 text-sm text-sky-300">
        Test gesendet. Schau in Discord nach.
      </p>
    );
  }
  if (saved) {
    return (
      <p className="mt-3 rounded-lg border border-emerald-800 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-300">
        Gespeichert.
      </p>
    );
  }
  return null;
}

export function TestButton({
  action,
  guildId,
  extra,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  guildId: string;
  extra?: Record<string, string>;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="guildId" value={guildId} />
      {extra
        ? Object.entries(extra).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))
        : null}
      <button
        type="submit"
        className="rounded-full border border-[#2a2c34] px-4 py-2 text-sm text-[#c5c8d2]"
      >
        {label}
      </button>
    </form>
  );
}
