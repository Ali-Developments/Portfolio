interface TechnologyIconProps {
  name: string;
  size?: number;
}

function normalizeTechKey(name: string): string {
  return name.trim().toLowerCase();
}

function renderTechMark(key: string) {
  // Official / recognizable SVG marks bundled locally (zero CDN / runtime fetch)
  if (key.includes("python")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#3776AB"
          d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H5.9S3 6.2 3 10.6c0 4.4 2.5 4.2 2.5 4.2h1.5v-2s-.1-2.5 2.4-2.5h4.2s2.3 0 2.3-2.3V4.3S16.3 2 11.9 2Zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"
        />
        <path
          fill="#FFD43B"
          d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2h-4.3v-.6h6.1s2.9.3 2.9-4.1c0-4.4-2.5-4.2-2.5-4.2H17v2s.1 2.5-2.4 2.5h-4.2s-2.3 0-2.3 2.3v3.7S7.7 22 12.1 22Zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"
        />
      </svg>
    );
  }

  if (key.includes("langgraph")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="5.5" cy="12" r="2.3" fill="#22D3EE" />
        <circle cx="12" cy="5.5" r="2.3" fill="#91B6E8" />
        <circle cx="18.5" cy="12" r="2.3" fill="#22D3EE" />
        <circle cx="12" cy="18.5" r="2.3" fill="#91B6E8" />
        <path
          d="M7.3 10.2 10.2 7.3M13.8 7.3l2.9 2.9M16.7 13.8l-2.9 2.9M10.2 16.7l-2.9-2.9"
          stroke="#22D3EE"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes("langchain")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          d="M9.5 14.5 6.8 17.2a3.2 3.2 0 0 1-4.5-4.5l3.2-3.2a3.2 3.2 0 0 1 4.5 0m4.5-.5 2.7-2.7a3.2 3.2 0 0 1 4.5 4.5l-3.2 3.2a3.2 3.2 0 0 1-4.5 0"
        />
      </svg>
    );
  }

  if (key.includes("langsmith")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="none"
          stroke="#FBBF24"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7h11v4H8l-4-2V7Zm4 4v7m4-7v7m-6 0h8"
        />
        <circle cx="18.5" cy="6.5" r="2" fill="#FBBF24" />
      </svg>
    );
  }

  if (key.includes("hugging face")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="12" cy="12" r="8.5" fill="#FFD21E" />
        <circle cx="9.2" cy="10.2" r="1.1" fill="#1E293B" />
        <circle cx="14.8" cy="10.2" r="1.1" fill="#1E293B" />
        <path
          d="M8.6 13.8c1 1.4 2.1 2 3.4 2s2.4-.6 3.4-2"
          fill="none"
          stroke="#1E293B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes("fastapi")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="12" cy="12" r="9.5" fill="#009688" />
        <path fill="#FFFFFF" d="M13 5.5 7.5 13h4l-.8 5.5L16.5 11h-4l.5-5.5Z" />
      </svg>
    );
  }

  if (key.includes("pytorch")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#EE4C2C"
          d="M17.2 7.8a7.4 7.4 0 1 1-10.4 0l3.7-3.7 1.6 1.6-3.7 3.7a5.1 5.1 0 1 0 7.2 0l1.6-1.6Z"
        />
        <circle cx="15.2" cy="6.3" r="1.3" fill="#EE4C2C" />
      </svg>
    );
  }

  if (key.includes("tensorflow")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#FF6F00"
          d="M12 2.5 3.5 7.4v4.4l5.2-3v11.7l3.3 1.9V6.8l5.2 3v-4.4L12 2.5Zm1.6 7.8v3.6l3.2 1.8v-3.5l3.7 2.1V9.9l-6.9-4v4.4Z"
        />
      </svg>
    );
  }

  if (key.includes("scikit")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="9" cy="14" r="5" fill="#F7931E" fillOpacity="0.88" />
        <circle cx="15.5" cy="9.5" r="4.2" fill="#3499CD" fillOpacity="0.88" />
      </svg>
    );
  }

  if (key.includes("xgboost")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          d="M5 5l14 14M19 5 5 19"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.2" fill="#91B6E8" />
      </svg>
    );
  }

  if (key.includes("opencv")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="12" cy="6.5" r="3.4" fill="none" stroke="#EF4444" strokeWidth="2.2" />
        <circle cx="7" cy="16" r="3.4" fill="none" stroke="#22C55E" strokeWidth="2.2" />
        <circle cx="17" cy="16" r="3.4" fill="none" stroke="#3B82F6" strokeWidth="2.2" />
      </svg>
    );
  }

  if (key.includes("numpy")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#4DABCF"
          d="M12 2.5 3.8 7.2v9.6L12 21.5l8.2-4.7V7.2L12 2.5Zm0 2.3 5.8 3.3L12 11.4 6.2 8.1 12 4.8Zm-6 5.2 5 2.9v5.9l-5-2.9V10Zm7 8.8v-5.9l5-2.9v5.9l-5 2.9Z"
        />
      </svg>
    );
  }

  if (key.includes("pandas")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <rect x="6" y="4" width="2.6" height="16" rx="1" fill="#91B6E8" />
        <rect x="10.8" y="4" width="2.6" height="5.5" rx="1" fill="#E70488" />
        <rect x="10.8" y="11.5" width="2.6" height="8.5" rx="1" fill="#91B6E8" />
        <rect x="15.6" y="6" width="2.6" height="12" rx="1" fill="#FFCA00" />
      </svg>
    );
  }

  if (key.includes("faiss")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="7" cy="7" r="2" fill="#00B4CC" />
        <circle cx="17" cy="7" r="2" fill="#91B6E8" />
        <circle cx="12" cy="12" r="2.4" fill="#7EE8F8" />
        <circle cx="7" cy="17" r="2" fill="#91B6E8" />
        <circle cx="17" cy="17" r="2" fill="#00B4CC" />
        <path d="M8.5 8.5 10.5 10.5M15.5 8.5 13.5 10.5M8.5 15.5 10.5 13.5M15.5 15.5 13.5 13.5" stroke="#526887" strokeWidth="1.4" />
      </svg>
    );
  }

  if (key.includes("chromadb")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="9.5" cy="12" r="5" fill="#FF6B35" fillOpacity="0.85" />
        <circle cx="14.5" cy="12" r="5" fill="#3B82F6" fillOpacity="0.8" />
      </svg>
    );
  }

  if (key.includes("azure")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path fill="#0078D4" d="M13.2 3.5 6.8 18.2H3.2L10.6 3.5h2.6Zm1.2 4.1 6.4 12.9H9.5l3.6-3.2h4l-2.7-9.7Z" />
      </svg>
    );
  }

  if (key.includes("aws")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="none"
          stroke="#FF9900"
          strokeWidth="2"
          strokeLinecap="round"
          d="M4.5 15.5c4.5 3.2 10.5 3.2 15 0m-2.5-.8 2.8.5-.7 2.6"
        />
        <path
          fill="#F0F3F8"
          d="M7 11.5h2.2l.8-2.2.8 2.2H13l-1.8-5H8.8l-1.8 5Zm7.2 0h2l1-3 1 3h2l1.6-5h-1.8l-.8 3-1-3h-1.6l-1 3-.8-3h-1.8l1.6 5Z"
        />
      </svg>
    );
  }

  if (key.includes("docker")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#2496ED"
          d="M13 6h2.4v2.2H13V6Zm-3.1 0h2.4v2.2H9.9V6ZM6.8 9.1h2.4v2.2H6.8V9.1Zm3.1 0h2.4v2.2H9.9V9.1Zm3.1 0h2.4v2.2H13V9.1Zm7.5 1.8c-.6-.4-1.8-.5-2.7-.3-.1-1-.7-1.9-1.5-2.5l-.4-.3-.3.4c-.4.6-.5 1.7-.3 2.5.1.5.3.9.6 1.2H3.3c-.2 1.9.3 3.9 1.6 5.2 1.3 1.4 3.2 2 5.6 2 4.8 0 8.5-2.1 10.3-6.4.8 0 2-.1 2.7-1.2.1-.2.2-.4.3-.7l-.3-.3Z"
        />
      </svg>
    );
  }

  if (key.includes("postgresql")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <ellipse cx="12" cy="6.5" rx="7" ry="3" fill="none" stroke="#60A5FA" strokeWidth="1.75" />
        <path
          fill="none"
          stroke="#60A5FA"
          strokeWidth="1.75"
          d="M5 6.5v10.8c0 1.7 3.1 3 7 3s7-1.3 7-3V6.5M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"
        />
      </svg>
    );
  }

  if (key.includes("streamlit")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path fill="#FF4B4B" d="M3 10.5 12 5l9 5.5-3.2 7.5H6.2L3 10.5Z" />
        <path fill="#FF9494" d="m12 5 4.2 13H7.8L12 5Z" />
      </svg>
    );
  }

  if (key.includes("ollama")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="none"
          stroke="#F0F3F8"
          strokeWidth="1.75"
          strokeLinejoin="round"
          d="M8 9V5.5L10.2 8h3.6L16 5.5V9c1.5 1 2.5 2.7 2.5 4.7 0 3.2-2.9 5.8-6.5 5.8s-6.5-2.6-6.5-5.8C5.5 11.7 6.5 10 8 9Z"
        />
        <circle cx="9.8" cy="13.2" r="1" fill="#F0F3F8" />
        <circle cx="14.2" cy="13.2" r="1" fill="#F0F3F8" />
      </svg>
    );
  }

  if (key.includes("git")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#F0F3F8"
          d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"
        />
      </svg>
    );
  }

  if (key.includes("gemini")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="#91B6E8"
          d="M12 2.5c.8 5.2 4.3 8.7 9.5 9.5-5.2.8-8.7 4.3-9.5 9.5-.8-5.2-4.3-8.7-9.5-9.5 5.2-.8 8.7-4.3 9.5-9.5Z"
        />
      </svg>
    );
  }

  if (key === "c++" || key === "c" || key.startsWith("sql")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          fill="none"
          stroke={key === "c++" ? "#00599C" : "#91B6E8"}
          strokeWidth="1.8"
          d="M12 3 4.5 7.3v9.4L12 21l7.5-4.3V7.3L12 3Z"
        />
        <text
          x="12"
          y="15"
          textAnchor="middle"
          fill="#F0F3F8"
          fontSize={key.startsWith("sql") ? "6.2" : "8"}
          fontWeight="700"
          fontFamily="monospace"
        >
          {key === "c++" ? "C++" : key.startsWith("sql") ? "SQL" : "C"}
        </text>
      </svg>
    );
  }

  if (key.includes("rag") || key.includes("llamaindex") || key.includes("bm25")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="#91B6E8" strokeWidth="1.75" />
        <path d="M14.8 14.8 19.5 19.5" stroke="#00B4CC" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes("voice") || key.includes("livekit") || key.includes("whisper") || key.includes("vad")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          d="M5 10v4m3.5-7v10M12 4v16m3.5-13v10M19 10v4"
          stroke="#38BDF8"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes("shap")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
        <path
          d="M4 17h6V7h4v10h6"
          fill="none"
          stroke="#00B4CC"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="7" r="1.8" fill="#7EE8F8" />
      </svg>
    );
  }

  // Fallback clean engineering glyph for abstract capabilities (MCP, Hybrid ReAct, Prompt Engineering, REST APIs, etc.)
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="tech-icon-svg">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill="none" stroke="#91B6E8" strokeWidth="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" fill="none" stroke="#00B4CC" strokeWidth="1.6" />
      <rect x="8.75" y="13.5" width="6.5" height="6.5" rx="1.5" fill="none" stroke="#91B6E8" strokeWidth="1.6" />
      <path d="M10.5 7.25h3M7.25 10.5l2.5 3M16.75 10.5l-2.5 3" stroke="#526887" strokeWidth="1.4" />
    </svg>
  );
}

export function TechnologyIcon({ name, size = 18 }: TechnologyIconProps) {
  const key = normalizeTechKey(name);
  return (
    <span
      className="tech-icon-frame"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {renderTechMark(key)}
    </span>
  );
}

export function TechnologyBadge({
  name,
  className = "tech-tag",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span className={`${className} tech-badge-with-icon`}>
      <TechnologyIcon name={name} size={17} />
      <span>{name}</span>
    </span>
  );
}

