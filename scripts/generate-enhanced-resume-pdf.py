import hashlib
import json
from pathlib import Path
import fitz
from pypdf import PdfReader
from playwright.sync_api import sync_playwright

OUT_DIR = Path("C:/Users/alimo/.gemini/antigravity/brain/15754abf-69b8-4e94-a022-c602b439cb2b")
SCRATCH_DIR = OUT_DIR / "scratch"
CANDIDATE_PDF = OUT_DIR / "Ali_Mostafa_Resume_Enhanced_Candidate.pdf"
ORIG_PDF = Path("public/Ali_Mostafa_Resume.pdf")
ORIG_INFO_PATH = SCRATCH_DIR / "orig_pdf_info.json"

# Authentic brand-colored vector icons (adapted for white paper legibility)
SOCIAL_ICONS = {
    "email": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#475569" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm0 2 8 5 8-5"/></svg>',
    "location": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#475569" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M12 21s-6-5.3-6-10.5a6 6 0 1 1 12 0C18 15.7 12 21 12 21Zm0-8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/></svg>',
    "portfolio": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5.5" fill="#242838"/><circle cx="12" cy="12" r="2.1" fill="#91B6E8"/><ellipse cx="12" cy="12" rx="8.2" ry="3.6" fill="none" stroke="#C6DCFA" stroke-width="1.4" transform="rotate(-24 12 12)"/><ellipse cx="12" cy="12" rx="8.2" ry="3.6" fill="none" stroke="#91B6E8" stroke-width="1.4" transform="rotate(24 12 12)"/></svg>',
    "linkedin": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#0A66C2" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    "github": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#181717" d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>',
    "mostaql": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5.5" fill="#2CABE3"/><path fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M15.2 14a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Zm2.6-2.6V14h-7.6c-.4 2.1-1.6 3.5-3.8 4"/></svg>',
    "external": '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="#242838" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M11 4h5v5m0-5L8.5 11.5M14 11.5v3.25A1.25 1.25 0 0 1 12.75 16h-7.5A1.25 1.25 0 0 1 4 14.75v-7.5A1.25 1.25 0 0 1 5.25 6H8.5"/></svg>',
    "play": '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="#242838" stroke-width="1.7"/><path fill="#242838" d="M8.3 6.8 13.5 10l-5.2 3.2V6.8Z"/></svg>',
}

TECH_ICONS = {
    "python": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3776AB" d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H5.9S3 6.2 3 10.6c0 4.4 2.5 4.2 2.5 4.2h1.5v-2s-.1-2.5 2.4-2.5h4.2s2.3 0 2.3-2.3V4.3S16.3 2 11.9 2Zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"/><path fill="#FFD43B" d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2h-4.3v-.6h6.1s2.9.3 2.9-4.1c0-4.4-2.5-4.2-2.5-4.2H17v2s.1 2.5-2.4 2.5h-4.2s-2.3 0-2.3 2.3v3.7S7.7 22 12.1 22Zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"/></svg>',
    "sql": '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6.5" rx="7" ry="3" fill="none" stroke="#336791" stroke-width="2"/><path fill="none" stroke="#336791" stroke-width="2" d="M5 6.5v10.8c0 1.7 3.1 3 7 3s7-1.3 7-3V6.5M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg>',
    "c": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#283593" d="M12 2.5 4 7.1v9.8l8 4.6 8-4.6V7.1L12 2.5Z"/><path fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" d="M14.8 9.2a3.7 3.7 0 1 0 0 5.6"/></svg>',
    "cpp": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00599C" d="M12 2.5 4 7.1v9.8l8 4.6 8-4.6V7.1L12 2.5Z"/><path fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" d="M10.8 9.5a2.7 2.7 0 1 0 0 5m3-2.5h3m-1.5-1.5v3"/></svg>',
    "langchain": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#0EA5E9" stroke-width="2.2" stroke-linecap="round" d="M9.5 14.5 6.8 17.2a3.2 3.2 0 0 1-4.5-4.5l3.2-3.2a3.2 3.2 0 0 1 4.5 0m4.5-.5 2.7-2.7a3.2 3.2 0 0 1 4.5 4.5l-3.2 3.2a3.2 3.2 0 0 1-4.5 0"/></svg>',
    "langgraph": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="2.4" fill="#0891B2"/><circle cx="12" cy="5.5" r="2.4" fill="#2563EB"/><circle cx="18.5" cy="12" r="2.4" fill="#0891B2"/><circle cx="12" cy="18.5" r="2.4" fill="#2563EB"/><path d="M7.3 10.2 10.2 7.3M13.8 7.3l2.9 2.9M16.7 13.8l-2.9 2.9M10.2 16.7l-2.9-2.9" stroke="#0891B2" stroke-width="1.6" stroke-linecap="round"/></svg>',
    "llamaindex": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="#7C3AED" stroke-width="2"/><path d="M14.8 14.8 19.5 19.5" stroke="#EC4899" stroke-width="2.2" stroke-linecap="round"/></svg>',
    "langsmith": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 7h11v4H8l-4-2V7Zm4 4v7m4-7v7m-6 0h8"/><circle cx="18.5" cy="6.5" r="2.1" fill="#F59E0B"/></svg>',
    "faiss": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="2.1" fill="#0284C7"/><circle cx="17" cy="7" r="2.1" fill="#2563EB"/><circle cx="12" cy="12" r="2.5" fill="#0EA5E9"/><circle cx="7" cy="17" r="2.1" fill="#2563EB"/><circle cx="17" cy="17" r="2.1" fill="#0284C7"/><path d="M8.5 8.5 10.5 10.5M15.5 8.5 13.5 10.5M8.5 15.5 10.5 13.5M15.5 15.5 13.5 13.5" stroke="#64748B" stroke-width="1.5"/></svg>',
    "chromadb": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.5" cy="12" r="5" fill="#FF6B35" fill-opacity="0.88"/><circle cx="14.5" cy="12" r="5" fill="#3B82F6" fill-opacity="0.82"/></svg>',
    "scikit": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="14" r="5" fill="#F7931E" fill-opacity="0.9"/><circle cx="15.5" cy="9.5" r="4.2" fill="#3499CD" fill-opacity="0.9"/></svg>',
    "tensorflow": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF6F00" d="M12 2.5 3.5 7.4v4.4l5.2-3v11.7l3.3 1.9V6.8l5.2 3v-4.4L12 2.5Zm1.6 7.8v3.6l3.2 1.8v-3.5l3.7 2.1V9.9l-6.9-4v4.4Z"/></svg>',
    "pytorch": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EE4C2C" d="M17.2 7.8a7.4 7.4 0 1 1-10.4 0l3.7-3.7 1.6 1.6-3.7 3.7a5.1 5.1 0 1 0 7.2 0l1.6-1.6Z"/><circle cx="15.2" cy="6.3" r="1.4" fill="#EE4C2C"/></svg>',
    "xgboost": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="#0284C7" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="12" r="2.3" fill="#2563EB"/></svg>',
    "fastapi": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#009688"/><path fill="#FFFFFF" d="M13 5.5 7.5 13h4l-.8 5.5L16.5 11h-4l.5-5.5Z"/></svg>',
    "streamlit": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF4B4B" d="M3 10.5 12 5l9 5.5-3.2 7.5H6.2L3 10.5Z"/><path fill="#FF9494" d="m12 5 4.2 13H7.8L12 5Z"/></svg>',
    "huggingface": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="#FFD21E"/><circle cx="9.2" cy="10.2" r="1.15" fill="#1E293B"/><circle cx="14.8" cy="10.2" r="1.15" fill="#1E293B"/><path d="M8.6 13.8c1 1.4 2.1 2 3.4 2s2.4-.6 3.4-2" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/></svg>',
    "ollama": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#1E293B" stroke-width="1.9" stroke-linejoin="round" d="M8 9V5.5L10.2 8h3.6L16 5.5V9c1.5 1 2.5 2.7 2.5 4.7 0 3.2-2.9 5.8-6.5 5.8s-6.5-2.6-6.5-5.8C5.5 11.7 6.5 10 8 9Z"/><circle cx="9.8" cy="13.2" r="1.1" fill="#1E293B"/><circle cx="14.2" cy="13.2" r="1.1" fill="#1E293B"/></svg>',
    "opencv": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6.5" r="3.4" fill="none" stroke="#EF4444" stroke-width="2.2"/><circle cx="7" cy="16" r="3.4" fill="none" stroke="#22C55E" stroke-width="2.2"/><circle cx="17" cy="16" r="3.4" fill="none" stroke="#3B82F6" stroke-width="2.2"/></svg>',
    "pandas": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="2.6" height="16" rx="1" fill="#150458"/><rect x="10.8" y="4" width="2.6" height="5.5" rx="1" fill="#E70488"/><rect x="10.8" y="11.5" width="2.6" height="8.5" rx="1" fill="#150458"/><rect x="15.6" y="6" width="2.6" height="12" rx="1" fill="#FFCA00"/></svg>',
    "numpy": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4DABCF" d="M12 2.5 3.8 7.2v9.6L12 21.5l8.2-4.7V7.2L12 2.5Zm0 2.3 5.8 3.3L12 11.4 6.2 8.1 12 4.8Zm-6 5.2 5 2.9v5.9l-5-2.9V10Zm7 8.8v-5.9l5-2.9v5.9l-5 2.9Z"/></svg>',
    "github": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#181717" d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>',
    "azure": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#0078D4" d="M13.2 3.5 6.8 18.2H3.2L10.6 3.5h2.6Zm1.2 4.1 6.4 12.9H9.5l3.6-3.2h4l-2.7-9.7Z"/></svg>',
    "aws": '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#FF9900" stroke-width="2" stroke-linecap="round" d="M4.5 15.5c4.5 3.2 10.5 3.2 15 0m-2.5-.8 2.8.5-.7 2.6"/><path fill="#232F3E" d="M7 11.5h2.2l.8-2.2.8 2.2H13l-1.8-5H8.8l-1.8 5Zm7.2 0h2l1-3 1 3h2l1.6-5h-1.8l-.8 3-1-3h-1.6l-1 3-.8-3h-1.8l1.6 5Z"/></svg>',
}

def ic_small(key: str) -> str:
    return f'<span class="ic-sm">{SOCIAL_ICONS[key]}</span>'

def skill(label: str, icon_key: str | None = None, comma: bool = True) -> str:
    suffix = "," if comma else ""
    if icon_key:
        return f'<span class="sk-item"><span class="sk-ic">{TECH_ICONS[icon_key]}</span><span>{label}{suffix}</span></span>'
    return f'<span class="sk-item"><span>{label}{suffix}</span></span>'

HTML = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Ali Mostafa — Resume</title>
<style>
  @page {{
    size: A4;
    margin: 13mm 14.5mm 12mm 14.5mm;
  }}
  * {{
    box-sizing: border-box;
  }}
  body {{
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #1f2937;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9pt;
    line-height: 1.38;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  a {{
    color: #242838;
    text-decoration: underline;
    text-decoration-color: #94a3b8;
    text-underline-offset: 2px;
  }}
  .ic-sm {{
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 10.5px;
    height: 10.5px;
    margin-right: 3.5px;
    vertical-align: -1.6px;
  }}
  .ic-sm svg {{
    width: 10.5px;
    height: 10.5px;
    display: block;
  }}
  .header-wrap {{
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
  }}
  .header-left {{
    min-width: 0;
  }}
  .header-name {{
    margin: 0;
    font-size: 21.5pt;
    font-weight: 700;
    color: #242838;
    letter-spacing: -0.02em;
    line-height: 1.06;
  }}
  .header-role {{
    margin: 3px 0 5px;
    font-size: 10.2pt;
    font-weight: 700;
    color: #526887;
  }}
  .contact-line {{
    margin: 2px 0 0;
    font-size: 8.7pt;
    color: #334155;
  }}
  .social-row {{
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 4px;
    flex-shrink: 0;
  }}
  .social-icon-btn {{
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 21px;
    height: 21px;
    text-decoration: none;
  }}
  .social-icon-btn svg {{
    width: 19px;
    height: 19px;
    display: block;
  }}
  .sep {{
    color: #64748b;
    margin: 0 5px;
  }}
  .top-rule {{
    border: 0;
    height: 1.8px;
    background: linear-gradient(90deg, #242838 0%, #526887 72%, #91B6E8 100%);
    margin: 8px 0 10px;
  }}
  .sec-title {{
    margin: 9.5px 0 4.5px;
    padding: 0 0 2.5px 6px;
    font-size: 10pt;
    font-weight: 700;
    color: #242838;
    border-left: 2.5px solid #91B6E8;
    border-bottom: 0.6px solid #cbd5e1;
  }}
  p {{
    margin: 2px 0 4px;
  }}
  .entry-title {{
    margin: 5.5px 0 1px;
    font-size: 9.2pt;
    font-weight: 700;
    color: #242838;
  }}
  .proj-head {{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
    margin: 6px 0 1px;
  }}
  .proj-head .entry-title {{
    margin: 0;
  }}
  .proj-actions {{
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
    font-size: 8.3pt;
    color: #526887;
  }}
  .entry-meta {{
    margin: 0 0 3px;
    font-size: 8.5pt;
    color: #526887;
  }}
  .proj-link {{
    display: inline-flex;
    align-items: center;
    gap: 2.5px;
    font-weight: 700;
    color: #242838;
  }}
  .proj-ic {{
    display: inline-flex;
    width: 10px;
    height: 10px;
  }}
  .proj-ic svg {{
    width: 10px;
    height: 10px;
    display: block;
  }}
  ul {{
    margin: 2px 0 4px;
    padding-left: 14px;
  }}
  li {{
    margin: 1.5px 0;
  }}
  .page-break {{
    page-break-before: always;
    break-before: page;
  }}
  .p2-header {{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1.4px solid #242838;
    padding-bottom: 4px;
    margin-bottom: 7px;
  }}
  .p2-name {{
    font-size: 14pt;
    font-weight: 700;
    color: #242838;
  }}
  .p2-role {{
    font-size: 8.8pt;
    color: #475569;
  }}
  .skills-group {{
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2.5px 7px;
    margin: 3.5px 0;
  }}
  .skill-cat {{
    font-weight: 700;
    color: #242838;
    margin-right: 1px;
  }}
  .sk-item {{
    display: inline-flex;
    align-items: center;
    gap: 3.5px;
  }}
  .sk-ic {{
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 12px;
    height: 12px;
    flex-shrink: 0;
  }}
  .sk-ic svg {{
    width: 12px;
    height: 12px;
    display: block;
  }}
  .tw-link {{
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 700;
    color: #242838;
  }}
  .tw-ic {{
    display: inline-flex;
    width: 12px;
    height: 12px;
  }}
  .tw-ic svg {{
    width: 12px;
    height: 12px;
    display: block;
  }}
  .course-row {{
    margin: 3px 0;
    line-height: 1.4;
  }}
</style>
</head>
<body>
  <!-- PAGE 1 -->
  <header class="header-wrap">
    <div class="header-left">
      <h1 class="header-name">Ali Mostafa</h1>
      <p class="header-role">AI Engineer | Agentic AI &amp; Intelligent Systems</p>
      <p class="contact-line">
        <span>{ic_small("email")}<a href="mailto:alimostafaalimahmoud@gmail.com">alimostafaalimahmoud@gmail.com</a></span>
        <span class="sep">/</span>
        <span>{ic_small("location")}Cairo, Egypt</span>
      </p>
    </div>
    <nav class="social-row" aria-label="Social Links">
      <a class="social-icon-btn" href="https://ali-developments-portfolio.vercel.app/" aria-label="Portfolio Website" title="Portfolio Website">{SOCIAL_ICONS["portfolio"]}</a>
      <a class="social-icon-btn" href="https://www.linkedin.com/in/ali-developments/" aria-label="LinkedIn: ali-developments" title="LinkedIn: ali-developments">{SOCIAL_ICONS["linkedin"]}</a>
      <a class="social-icon-btn" href="https://github.com/Ali-Developments" aria-label="GitHub: Ali-Developments" title="GitHub: Ali-Developments">{SOCIAL_ICONS["github"]}</a>
      <a class="social-icon-btn" href="https://mostaql.com/u/ALY_MOSTAFA_ALY" aria-label="Mostaql Profile" title="Mostaql Profile">{SOCIAL_ICONS["mostaql"]}</a>
    </nav>
  </header>
  <hr class="top-rule" />

  <h2 class="sec-title">Professional Summary</h2>
  <p>
    AI Engineering undergraduate specializing in agentic AI, multi-agent systems and LLM-powered applications.
    Hands-on experience with Python, LangGraph, LangChain, retrieval-augmented generation (RAG), tool
    integration and Azure AI. Creator of the LangChain Learning Journey newsletter, reaching 4,700+ readers.
  </p>

  <h2 class="sec-title">Education</h2>
  <p class="entry-title">B.Sc. Artificial Intelligence Engineering</p>
  <p class="entry-meta">New Ismailia National University / 2022 - Expected 2027 / CGPA: 3.50/4.00</p>

  <h2 class="sec-title">Experience</h2>
  <p class="entry-title">Azure AI Engineer (Internship) - Qualidev</p>
  <p class="entry-meta">Jul 2024 - Feb 2025 (8 months) / Cairo, Egypt</p>
  <ul>
    <li>Completed hands-on Microsoft Learn labs with Azure OpenAI, Cognitive Services, Azure ML Studio and Azure Blob Storage.</li>
    <li>Practiced Azure learning paths AZ-900, AI-900, AI-102 and AZ-104 (non-certified coursework).</li>
    <li>Explored chatbot development, NLP and LLM applications; built mini-demos with LangChain and Azure services.</li>
  </ul>

  <h2 class="sec-title">Selected Engineering Projects</h2>

  <div class="proj-head">
    <p class="entry-title">PetroNarm AI - Intelligent Produced Water Management</p>
    <span class="proj-actions">
      <a class="proj-link" href="https://ali-developments-portfolio.vercel.app/work/petronarm-ai"><span class="proj-ic">{SOCIAL_ICONS["external"]}</span><span>Project</span></a>
      <span>/</span>
      <a class="proj-link" href="https://drive.google.com/file/d/1eoTvDkVGKpcJl8Ua4tMCcqYErvuvKk9P/view?usp=sharing"><span class="proj-ic">{SOCIAL_ICONS["play"]}</span><span>Demo</span></a>
    </span>
  </div>
  <p class="entry-meta">Aug 2026 - Present / Graduation project (in development)</p>
  <ul>
    <li>Developing a decision-support system for produced water analysis, treatment optimization and industrial reuse recommendations.</li>
    <li>Designing LangGraph agent workflows that connect water-quality data, ML predictions, SHAP explanations and optimization outputs.</li>
    <li>Contributing to water-quality monitoring and treatment simulation integration.</li>
  </ul>

  <div class="proj-head">
    <p class="entry-title">DevSim AI - Agentic Virtual Software Workplace</p>
    <span class="proj-actions">
      <a class="proj-link" href="https://ali-developments-portfolio.vercel.app/work/devsim-ai"><span class="proj-ic">{SOCIAL_ICONS["external"]}</span><span>Project &amp; demo</span><span class="proj-ic">{SOCIAL_ICONS["play"]}</span></a>
    </span>
  </div>
  <p class="entry-meta">Nov 2026 - Present / Collaborative working prototype</p>
  <ul>
    <li>Co-led multi-agent architecture and LangGraph orchestration for AI Client, Project Manager, Senior Engineer and QA Engineer agents.</li>
    <li>Focused on shared agent state and the Senior Engineer Agent for repository-aware mentorship and engineering feedback.</li>
    <li>Contributed to Egyptian Arabic voice AI research and integration using LiveKit.</li>
  </ul>

  <div class="proj-head">
    <p class="entry-title">StudentOps AI - Intelligent Student Operations Assistant</p>
    <span class="proj-actions">
      <a class="proj-link" href="https://ali-developments-portfolio.vercel.app/work/studentops-ai"><span class="proj-ic">{SOCIAL_ICONS["external"]}</span><span>Project &amp; demo</span><span class="proj-ic">{SOCIAL_ICONS["play"]}</span></a>
    </span>
  </div>
  <p class="entry-meta">Aug 2026 - Oct 2026 / Collaborative engineering project</p>
  <ul>
    <li>Contributed to AI-assisted administrative workflows in a custom deterministic-first hybrid ReAct architecture.</li>
    <li>Collaborated on role-based access control (RBAC), human-in-the-loop approvals and controlled tool execution.</li>
  </ul>

  <!-- PAGE 2 -->
  <div class="page-break"></div>
  <div class="p2-header">
    <span class="p2-name">Ali Mostafa</span>
    <span class="p2-role">AI Engineer</span>
  </div>

  <h2 class="sec-title" style="margin-top: 2px;">Additional Project</h2>
  <p class="entry-title">COURTRIX - AI Legal Assistant</p>
  <p class="entry-meta">Jan 2026 - Aug 2026 / MVP</p>
  <ul>
    <li>Developed document analysis, legal Q&amp;A and automation workflows using LangChain, LangGraph, RAG, FAISS and BM25.</li>
    <li>Contributed to MVP development, product validation and startup pitching.</li>
  </ul>

  <h2 class="sec-title">Volunteering</h2>
  <p class="entry-title">AI Instructor (Volunteer) - IEEE Suez Canal University Student Branch</p>
  <p class="entry-meta">Oct 2025 - Aug 2026</p>
  <ul>
    <li>Delivered 2 IEEE Tech Nights sessions on AI agents, LangChain, LangGraph and RAG; mentored 15+ learners through practical AI projects.</li>
    <li>Created hands-on demonstrations and educational materials; represented the AI Committee during Opening Club Day.</li>
  </ul>

  <h2 class="sec-title">Technical Skills</h2>
  <div class="skills-group">
    <span class="skill-cat">Programming:</span>
    {skill("Python", "python")} {skill("SQL", "sql")} {skill("C", "c")} {skill("C++", "cpp", False)}
  </div>
  <div class="skills-group">
    <span class="skill-cat">Agentic AI &amp; LLMs:</span>
    {skill("LangChain", "langchain")} {skill("LangGraph", "langgraph")} {skill("LlamaIndex", "llamaindex")} {skill("RAG")} {skill("AI agents")} {skill("voice AI")} {skill("prompt engineering")} {skill("LangSmith", "langsmith")} {skill("MCP", None, False)}
  </div>
  <div class="skills-group">
    <span class="skill-cat">Retrieval:</span>
    {skill("FAISS", "faiss")} {skill("ChromaDB", "chromadb")} {skill("BM25", None, False)}
  </div>
  <div class="skills-group">
    <span class="skill-cat">ML &amp; deep learning:</span>
    {skill("Scikit-learn", "scikit")} {skill("TensorFlow", "tensorflow")} {skill("PyTorch", "pytorch")} {skill("XGBoost", "xgboost")} {skill("CNNs")} {skill("LSTMs")} {skill("GANs")} {skill("RNNs", None, False)}
  </div>
  <div class="skills-group">
    <span class="skill-cat">Frameworks &amp; platforms:</span>
    {skill("FastAPI", "fastapi")} {skill("Streamlit", "streamlit")} {skill("Hugging Face", "huggingface")} {skill("Ollama", "ollama")} {skill("OpenCV", "opencv")} {skill("Pandas", "pandas")} {skill("NumPy", "numpy")} {skill("GitHub", "github", False)}
  </div>
  <div class="skills-group">
    <span class="skill-cat">Cloud &amp; automation:</span>
    {skill("Azure AI", "azure")} {skill("Azure OpenAI", "azure")} {skill("Azure ML", "azure")} {skill("AWS Bedrock", "aws")} {skill("REST APIs")} {skill("API integration")} {skill("workflow automation", None, False)}
  </div>

  <h2 class="sec-title">Technical Writing</h2>
  <p style="margin-top: 4px;">
    <a class="tw-link" href="https://www.linkedin.com/newsletters/7378849521512099840/"><span class="tw-ic">{SOCIAL_ICONS["linkedin"]}</span><span>Creator - LangChain Learning Journey</span></a>
  </p>
  <p>
    Technical LinkedIn newsletter with 4,700+ readers; practical articles on LangChain, LangGraph, AI agents, RAG and modern LLM engineering.
  </p>

  <h2 class="sec-title">Awards</h2>
  <ul>
    <li>Second Place - ICEISIS 2026 Paper Presentation Award</li>
    <li>Second Place - Student Research Competition</li>
    <li>Golden of Goldens Award - IEEE SCU (2026)</li>
  </ul>

  <h2 class="sec-title">Courses &amp; Training</h2>
  <p class="course-row"><span class="skill-cat">Agent engineering:</span> LangChain Academy: Deep Agents; Ambient Agents with LangGraph; Foundation: Building Reliable Agents. Hugging Face: Agents Course; AI Agent Fundamentals.</p>
  <p class="course-row"><span class="skill-cat">LLM engineering:</span> NVIDIA: Building RAG Agents with LLMs; Building LLM Applications With Prompt Engineering. Udemy: Complete GenAI course with LangChain and Hugging Face.</p>
  <p class="course-row"><span class="skill-cat">Cloud and AI:</span> AWS Academy Graduate - AWS Academy Cloud Architecting; AWS: Planning a Gen AI Project; Udacity: Introducing Generative AI with AWS; Huawei: HCIA-AI V3.5 Course; NTI - Cloud Architect.</p>
  <p class="course-row"><span class="skill-cat">Additional training:</span> ITI - NVIDIA DLI Summer Training; HarvardX: Exercising Leadership: Foundational Principles; InnovEgypt Business Validation Challenge (participation).</p>

  <h2 class="sec-title">Languages</h2>
  <p>Arabic: Native / English: B1 (CEFR)</p>
</body>
</html>
"""

html_path = SCRATCH_DIR / "enhanced_resume_v2.html"
html_path.write_text(HTML, encoding="utf-8")

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto(html_path.as_uri(), wait_until="load")
    page.pdf(
        path=str(CANDIDATE_PDF),
        format="A4",
        print_background=True,
        prefer_css_page_size=True,
    )
    browser.close()

# Verify enhanced PDF with PyMuPDF and pypdf
doc = fitz.open(CANDIDATE_PDF)
reader = PdfReader(str(CANDIDATE_PDF))
orig = json.loads(ORIG_INFO_PATH.read_text(encoding="utf-8"))

enhanced_links = []
enhanced_fonts = set()
enhanced_text_pages = []
for i, page in enumerate(doc):
    pix = page.get_pixmap(dpi=150)
    pix.save(str(OUT_DIR / f"enhanced-v2-p{i+1}.png"))
    if i == 0:
        page.get_pixmap(dpi=260, clip=fitz.Rect(25, 25, 420, 148)).save(str(OUT_DIR / "enhanced-v2-closeup-contact.png"))
        page.get_pixmap(dpi=250, clip=fitz.Rect(25, 435, 560, 745)).save(str(OUT_DIR / "enhanced-v2-closeup-projects.png"))
    if i == 1:
        page.get_pixmap(dpi=250, clip=fitz.Rect(25, 250, 560, 540)).save(str(OUT_DIR / "enhanced-v2-closeup-skills.png"))
    enhanced_links.extend([l.get("uri") for l in page.get_links() if l.get("uri")])
    enhanced_fonts.update(f[3] for f in page.get_fonts())
    enhanced_text_pages.append(page.get_text("text"))

orig_links = [l["uri"] for p in orig["page_details"] for l in p["links"]]
pypdf_text = "\n".join(page.extract_text() or "" for page in reader.pages)

def norm_tokens(s: str) -> set[str]:
    return set(s.lower().replace("•", " ").split())

orig_full = "\n".join(p["text"] for p in orig["page_details"])
enh_full = "\n".join(enhanced_text_pages)
missing_tokens = sorted(norm_tokens(orig_full) - norm_tokens(enh_full))

print(json.dumps({
    "candidatePdf": str(CANDIDATE_PDF),
    "sizeBytes": CANDIDATE_PDF.stat().st_size,
    "sha256": hashlib.sha256(CANDIDATE_PDF.read_bytes()).hexdigest(),
    "pageCount": len(doc),
    "pypdfPageCount": len(reader.pages),
    "fonts": sorted(enhanced_fonts),
    "origLinksCount": len(orig_links),
    "enhancedLinksCount": len(enhanced_links),
    "allOrigLinksPreserved": set(orig_links) == set(enhanced_links),
    "missingTokensVsOriginal": missing_tokens,
    "pypdfExtractLen": len(pypdf_text),
}, indent=2))
