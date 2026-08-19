export function Avatar({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar_url is a user-supplied/Storage URL, not a known-domain asset; next/image would need per-domain remotePatterns config for something we don't upload yet.
      <img
        src={src}
        alt={name}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center rounded-full bg-[rgb(var(--primary-soft))] font-display font-semibold text-[rgb(var(--primary))]"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials}
    </div>
  );
}
