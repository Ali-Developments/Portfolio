# Canalix Design System — Midnight Intelligence

Canalix is Ali Mostafa's AI portfolio companion, styled with the **Midnight Intelligence** design system (`config/brand.ts`).

## Character Materials & Palette

| Element | Token | Hex | Role |
| :--- | :--- | :--- | :--- |
| Outer Shell | Brushed Silver / Pearl | `#E2E8F2` → `#BCC7D8` → `#526887` | Rounded geometric companion shell |
| Material Accent | Midnight Navy | `#242838` | Structural shading & 3D core emissive |
| Digital Visor | Obsidian Visor | `#0D111A` | High-contrast dark face plate |
| Expressive Eyes | Ice Blue | `#91B6E8` / `#C6DCFA` | Luminous expressive eyes & thinking/responding cues |
| Orbital Rings | Steel Blue / Ice Blue | `#526887` / `#91B6E8` | Harmonic rotating rings |
| Protected State | Cool Cyan-Blue | `#6FAEC9` | Calm protective shield indicator |
| Error State | Warm Amber | `#E09F7D` | Distinct gentle concerned expression |
| Offline State | Silver Slate | `#6B768B` | Resting / sleeping state |

## Preserved Expression & Motion States

All 13 expression states (`welcome`, `idle`, `listening`, `curious`, `thinking`, `searching`, `working`, `responding`, `happy`, `success`, `protected`, `error`, `offline`), compact `CanalixAvatar`, `MiniAgent` companions, and `DynamicPageEnvironment` backgrounds respect `prefers-reduced-motion` and the global `Pause motion` control without altering LangGraph, provider routing, or security guard behavior.

