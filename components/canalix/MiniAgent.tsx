"use client";

interface MiniAgentProps {
  label?: string;
  active?: boolean;
  tone?: "primary" | "secondary" | "pearl";
  size?: number;
}

/**
 * Compact companion mini-agent satellite used around Canalix in the chat stage
 * and inside collaborative living page environments.
 */
export function MiniAgent({
  label,
  active = false,
  tone = "primary",
  size = 18,
}: MiniAgentProps) {
  const fill =
    tone === "pearl"
      ? "#E2E8F2"
      : tone === "secondary"
        ? "#526887"
        : "#91B6E8";

  return (
    <span
      className="mini-agent"
      data-active={active ? "true" : "false"}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke={fill}
          strokeOpacity={active ? "0.52" : "0.28"}
          strokeWidth="1"
        />
        <rect x="6.5" y="7.5" width="11" height="9" rx="4.2" fill={fill} />
        <rect x="8.2" y="9.5" width="7.6" height="4.8" rx="2.2" fill="#0D111A" />
        <circle cx="10.6" cy="11.9" r="0.9" fill="#91B6E8" />
        <circle cx="13.4" cy="11.9" r="0.9" fill="#91B6E8" />
      </svg>
      {label && <span className="mini-agent-label">{label}</span>}
    </span>
  );
}
