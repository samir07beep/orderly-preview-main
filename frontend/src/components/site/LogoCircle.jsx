import { useState } from "react";

export const LogoCircle = ({ src, initials, color, name, size = 56, testid }) => {
  const [failed, setFailed] = useState(!src);
  return failed ? (
    <span
      data-testid={testid}
      aria-label={name}
      className="flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white ring-1 ring-white/15"
      style={{ width: size, height: size, background: color, fontSize: size * 0.3 }}
    >
      {initials}
    </span>
  ) : (
    <img
      data-testid={testid}
      src={encodeURI(src)}
      alt={name}
      onError={() => setFailed(true)}
      className="shrink-0 rounded-full bg-[#090610] object-cover ring-1 ring-white/10"
      style={{ width: size, height: size }}
    />
  );
};
