# 🎨 Naukari Portal — Modern UI/UX Complete Redesign Guide
## (Agent Step-by-Step Instructions — Pura Kaam Khud Karo)

> **Target**: Naukari portal ko 2026 ka modern, premium job portal look dena — inspired by Naukri.com + LinkedIn + Glassdoor.
> **Stack**: React 18 + TypeScript + Tailwind CSS + CSS Modules (existing)
> **Working Directory**: `D:\project\working\main project\naukari\frontend\src`

---

## 📋 Before You Start — Read These Rules

1. **Existing code mat todhna** — Sirf CSS aur JSX structure change karo. Logic, routes, state management, API calls ko mat chhuona.
2. **Existing CSS classes extend karo** — Naye classes add karo ya override karo. Purani delete mat karo jab tak sure na ho.
3. **Tailwind + Custom CSS dono chalenge** — Project mein dono already use hain.
4. **Har step ke baad mentally verify karo**: "Kya ye existing functionality break to nahi ho gayi?"
5. **Font**: `Inter` font ko Google Fonts se add karna hai (Step 1 mein karenge). Ye sabse zaroori hai.
6. **Color Palette** (ye follow karo pure project mein):
   - Primary Blue: `#4F46E5` (Indigo-600)
   - Primary Dark: `#3730A3` (Indigo-800)
   - Accent: `#06B6D4` (Cyan-500)
   - Success: `#10B981`
   - Warning: `#F59E0B`
   - Danger: `#EF4444`
   - Text Primary: `#111827`
   - Text Secondary: `#6B7280`
   - Border: `#E5E7EB`
   - Background: `#F9FAFB`
   - White Card: `#FFFFFF`

---

## 📂 Project Structure (Jahan Kaam Hoga)

```
frontend/src/
├── styles/
│   ├── index.css          <- Global tokens, fonts, scrollbar
│   ├── typography.css     <- All text styles
│   └── buttons.css        <- Button system
├── components/
│   ├── layout/
│   │   ├── Header/Header.tsx + Header.css    <- Step 3
│   │   └── Footer/Footer.tsx + Footer.css    <- Step 4
│   └── common/
│       ├── Button/Button.tsx                 <- Step 2
│       └── Loading/Loading.tsx               <- Step 2
├── pages/
│   ├── Home/Home.tsx + Home.css              <- Step 5 (Most Important)
│   ├── JobSearch/JobSearch.tsx + JobSearch.css <- Step 6
│   ├── JobDetails/JobDetails.tsx + JobDetails.css <- Step 7
│   ├── SeekerProfile/SeekerProfile.tsx       <- Step 8
│   ├── SeekerDashboard/                      <- Step 9
│   ├── ProviderDashboard/                    <- Step 9
│   └── Admin/Dashboard.tsx + Dashboard.css  <- Step 10
```

---

## ✅ STEP 1: Global Design System Setup
### File: `frontend/src/styles/index.css`

**Existing file mein yeh REPLACE/ADD karo:**

```css
/* === IMPORT INTER FONT === */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@import './typography.css';
@import './buttons.css';

/* ===========================
   CSS DESIGN TOKENS (ROOT)
   =========================== */
:root {
  /* Colors */
  --color-primary: #4F46E5;
  --color-primary-dark: #3730A3;
  --color-primary-light: #EEF2FF;
  --color-accent: #06B6D4;
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;

  /* Text */
  --text-primary: #111827;
  --text-secondary: #6B7280;
  --text-muted: #9CA3AF;
  --text-inverse: #FFFFFF;

  /* Surfaces */
  --bg-base: #F9FAFB;
  --bg-white: #FFFFFF;
  --bg-card: #FFFFFF;
  --bg-hover: #F3F4F6;

  /* Borders */
  --border-color: #E5E7EB;
  --border-radius-sm: 8px;
  --border-radius-md: 12px;
  --border-radius-lg: 16px;
  --border-radius-xl: 24px;
  --border-radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-hover: 0 8px 25px rgba(79, 70, 229, 0.15);

  /* Transitions */
  --transition-fast: all 0.15s ease;
  --transition-normal: all 0.25s ease;
  --transition-slow: all 0.4s ease;

  /* Spacing */
  --spacing-container: 1280px;
}

/* ===========================
   BASE RESET & BODY
   =========================== */
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-primary);
  background-color: var(--bg-base);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ===========================
   GLOBAL UTILITY CLASSES
   =========================== */

.container {
  max-width: var(--spacing-container);
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* Modern Card */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-card);
  transition: var(--transition-normal);
}

.card:hover {
  box-shadow: var(--shadow-hover);
  transform: translateY(-2px);
}

/* Badge */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: var(--border-radius-full);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.badge-primary { background: var(--color-primary-light); color: var(--color-primary); }
.badge-success { background: #ECFDF5; color: var(--color-success); }
.badge-warning { background: #FFFBEB; color: var(--color-warning); }
.badge-danger  { background: #FEF2F2; color: var(--color-danger); }

/* Tag Chips */
.tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: #F3F4F6;
  color: var(--text-secondary);
  border-radius: var(--border-radius-full);
  font-size: 13px;
  font-weight: 500;
  transition: var(--transition-fast);
  cursor: pointer;
  border: 1px solid transparent;
}

.tag:hover {
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-color: var(--color-primary);
}

/* Custom Scrollbar */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #9CA3AF; }

/* ===========================
   ANIMATIONS
   =========================== */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes pulse-soft {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.5; }
}

.animate-fade-in-up { animation: fadeInUp 0.5s ease both; }
.animate-fade-in    { animation: fadeIn 0.3s ease both; }

/* Skeleton Loading */
.skeleton {
  background: linear-gradient(90deg, #F3F4F6 25%, #E5E7EB 50%, #F3F4F6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: var(--border-radius-sm);
}

/* ======= MODERN FORM ELEMENTS ======= */
.form-group { margin-bottom: 1.25rem; }

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 6px;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1.5px solid #E5E7EB;
  border-radius: 10px;
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  color: #111827;
  background: #FAFAFA;
  transition: all 0.15s ease;
  line-height: 1.5;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #4F46E5;
  background: white;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.form-input::placeholder,
.form-textarea::placeholder { color: #9CA3AF; }

.form-error-msg {
  font-size: 12px;
  color: #EF4444;
  margin-top: 4px;
}
```

---

## ✅ STEP 2: Button Component Upgrade
### File: `frontend/src/components/common/Button/Button.tsx` — PURA REPLACE KARO

```tsx
import React from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  pill?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  pill = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...props
}) => {
  const base = [
    'inline-flex items-center justify-center font-semibold',
    'transition-all duration-200 ease-out',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
    'active:scale-95',
  ].join(' ');

  const variants: Record<string, string> = {
    primary:   'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-200 focus:ring-indigo-500',
    secondary: 'bg-gray-800 text-white hover:bg-gray-900 hover:-translate-y-0.5 hover:shadow-lg focus:ring-gray-700',
    outline:   'bg-white text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-600 hover:text-white hover:-translate-y-0.5 hover:shadow-md focus:ring-indigo-500',
    ghost:     'bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-400',
    danger:    'bg-red-600 text-white hover:bg-red-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-200 focus:ring-red-500',
    success:   'bg-emerald-600 text-white hover:bg-emerald-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-200 focus:ring-emerald-500',
  };

  const sizes: Record<string, string> = {
    xs: 'px-2.5 py-1 text-xs gap-1',
    sm: 'px-3.5 py-1.5 text-sm gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2',
    xl: 'px-8 py-4 text-lg gap-2.5',
  };

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], pill ? 'rounded-full' : 'rounded-xl', fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : leftIcon && <span>{leftIcon}</span>}
      {children}
      {!loading && rightIcon && <span>{rightIcon}</span>}
    </button>
  );
};

export default Button;
```

---

## ✅ STEP 3: Header Redesign
### 3A. `frontend/src/components/layout/Header/Header.css` — PURA REPLACE KARO

```css
.header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid #E5E7EB;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.header-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  gap: 2rem;
}

.header-logo {
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.header-logo-text {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-link {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.header-link:hover {
  color: #4F46E5;
  background: #EEF2FF;
}

.header-welcome {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  padding: 6px 14px;
  border-radius: 8px;
}

.header-welcome-clickable {
  cursor: pointer;
  transition: all 0.15s ease;
}

.header-welcome-clickable:hover {
  background: #F3F4F6;
  color: #4F46E5;
}

@media (max-width: 640px) {
  .header-content { height: 56px; }
  .header-logo-text { font-size: 18px; }
}
```

### 3B. `frontend/src/components/layout/Header/Header.tsx`

> **Logo Link block ko FIND karo** (`<Link to={ROUTES.HOME} className="header-logo">`) aur replace karo:

```tsx
<Link to={ROUTES.HOME} className="header-logo">
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="30" height="30" rx="8" fill="url(#logoGrad)"/>
    <defs>
      <linearGradient id="logoGrad" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4F46E5"/>
        <stop offset="1" stopColor="#7C3AED"/>
      </linearGradient>
    </defs>
    <path d="M9 22V11l6-4 6 4v11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 22v-7h6v7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
  <span className="header-logo-text">Naukari</span>
</Link>
```

> **Nav mein (unauthenticated state mein, pehle link ke baad) yeh links bhi add karo:**
```tsx
<Link to={ROUTES.JOB_SEARCH} className="header-link">Browse Jobs</Link>
<Link to={ROUTES.COMPANIES} className="header-link">Companies</Link>
```

---

## ✅ STEP 4: Footer Redesign
### `frontend/src/components/layout/Footer/Footer.css` — PURA REPLACE KARO

```css
.footer {
  background: #0F172A;
  color: #94A3B8;
}

.footer-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.footer-content {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 3rem;
  padding: 4rem 0 3rem;
}

.footer-logo {
  font-size: 24px;
  font-weight: 800;
  background: linear-gradient(135deg, #818CF8, #38BDF8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 12px;
}

.footer-tagline {
  font-size: 14px;
  line-height: 1.7;
  color: #64748B;
  margin: 0 0 20px;
  max-width: 280px;
}

.footer-social {
  display: flex;
  gap: 10px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #1E293B;
  color: #64748B;
  transition: all 0.2s ease;
  text-decoration: none;
}

.social-link:hover {
  background: #4F46E5;
  color: white;
  transform: translateY(-2px);
}

.social-icon { width: 16px; height: 16px; }

.footer-heading {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #E2E8F0;
  margin: 0 0 16px;
}

.footer-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-link {
  font-size: 14px;
  color: #64748B;
  text-decoration: none;
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
}

.footer-link:hover {
  color: #818CF8;
  transform: translateX(3px);
}

.footer-bottom {
  border-top: 1px solid #1E293B;
  padding: 1.5rem 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.footer-copyright {
  font-size: 13px;
  color: #475569;
  margin: 0;
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
  .footer-brand { grid-column: 1 / -1; }
}

@media (max-width: 480px) {
  .footer-content { grid-template-columns: 1fr; }
  .footer-bottom { flex-direction: column; gap: 1rem; text-align: center; }
}
```

---

## ✅ STEP 5: Homepage Complete Redesign (SABSE IMPORTANT!)

### 5A. `frontend/src/pages/Home/Home.css` — PURA REPLACE KARO

```css
/* ======= MODERN HOME PAGE ======= */
.home-container { min-height: 100vh; background: #F8FAFF; }

/* HERO */
.home-hero {
  background: linear-gradient(135deg, #1E1B4B 0%, #312E81 40%, #1E40AF 100%);
  position: relative;
  overflow: hidden;
  padding: 5rem 0 6rem;
}

.home-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0);
  background-size: 40px 40px;
}

.home-hero-glow {
  position: absolute;
  width: 600px; height: 600px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%);
  top: -200px; right: -100px;
  pointer-events: none;
}

.home-hero-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
  position: relative;
  z-index: 1;
}

.home-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 100px;
  font-size: 13px;
  font-weight: 600;
  color: #A5B4FC;
  margin-bottom: 1.5rem;
  backdrop-filter: blur(10px);
}

.home-hero-eyebrow-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #34D399;
  animation: pulse-soft 2s infinite;
}

.home-hero-title {
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: #FFFFFF;
  margin: 0 0 1rem;
}

.home-hero-title-highlight {
  background: linear-gradient(135deg, #A5B4FC, #67E8F9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.home-hero-subtitle {
  font-size: 17px;
  color: #A5B4FC;
  margin: 0 0 2.5rem;
}

/* SEARCH BAR */
.home-search-wrapper {
  background: white;
  border-radius: 16px;
  padding: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  max-width: 780px;
  margin-bottom: 1.5rem;
}

.home-search-field {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-right: 1px solid #E5E7EB;
}

.home-search-field:last-of-type { border-right: none; }

.home-search-icon { width: 18px; height: 18px; color: #9CA3AF; flex-shrink: 0; }

.home-search-input {
  border: none;
  outline: none;
  font-size: 14px;
  font-family: 'Inter', sans-serif;
  color: #111827;
  width: 100%;
  background: transparent;
}

.home-search-input::placeholder { color: #9CA3AF; }

.home-search-btn {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 700;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.home-search-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(79,70,229,0.4);
}

/* Quick Tags */
.home-quick-tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.home-quick-tags-label { font-size: 13px; color: rgba(255,255,255,0.5); font-weight: 500; }

.home-quick-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: rgba(255,255,255,0.8);
  border-radius: 100px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Inter', sans-serif;
}

.home-quick-tag:hover { background: rgba(255,255,255,0.2); color: white; }

/* Stats */
.home-stats {
  display: flex;
  gap: 3rem;
  margin-top: 3rem;
  padding-top: 2.5rem;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.home-stat-item { text-align: center; }
.home-stat-number { display: block; font-size: 28px; font-weight: 800; color: white; line-height: 1; }
.home-stat-label { display: block; font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 4px; font-weight: 500; }

/* ROLES SECTION */
.home-roles-section { background: white; padding: 5rem 0; border-bottom: 1px solid #E5E7EB; }
.home-roles-container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; }

.home-section-eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #4F46E5;
  margin-bottom: 8px;
}

.home-section-title {
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 800;
  color: #111827;
  margin: 0 0 0.5rem;
  letter-spacing: -0.02em;
}

.home-section-desc { font-size: 16px; color: #6B7280; margin: 0 0 3rem; }

.home-role-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  max-width: 900px;
}

.home-role-card {
  background: #F9FAFB;
  border: 2px solid #E5E7EB;
  border-radius: 20px;
  padding: 2.5rem;
  cursor: pointer;
  transition: all 0.25s ease;
  text-align: left;
  position: relative;
  overflow: hidden;
}

.home-role-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 4px;
  background: linear-gradient(90deg, #4F46E5, #7C3AED);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.home-role-card:hover {
  border-color: #4F46E5;
  background: white;
  box-shadow: 0 20px 40px rgba(79,70,229,0.12);
  transform: translateY(-4px);
}

.home-role-card:hover::before { opacity: 1; }

.home-role-card-provider:hover { border-color: #0891B2; box-shadow: 0 20px 40px rgba(8,145,178,0.12); }
.home-role-card-provider::before { background: linear-gradient(90deg, #0891B2, #0E7490); }

.home-role-icon-box {
  width: 56px; height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.25rem;
}

.home-role-icon-box-provider { background: linear-gradient(135deg, #0891B2, #0E7490); }
.home-role-icon-box svg { width: 26px; height: 26px; color: white; }

.home-role-card-title { font-size: 20px; font-weight: 700; color: #111827; margin: 0 0 8px; }
.home-role-card-desc { font-size: 14px; color: #6B7280; margin: 0 0 1.5rem; line-height: 1.6; }

.home-role-features { list-style: none; padding: 0; margin: 0 0 1.5rem; display: flex; flex-direction: column; gap: 8px; }

.home-role-feature-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #374151; font-weight: 500; }

.home-role-feature-check {
  width: 18px; height: 18px;
  border-radius: 50%;
  background: #ECFDF5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.home-role-feature-check svg { width: 10px; height: 10px; color: #10B981; }

.home-role-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.home-role-btn:hover { box-shadow: 0 8px 20px rgba(79,70,229,0.3); transform: translateX(3px); }
.home-role-btn-provider { background: linear-gradient(135deg, #0891B2, #0E7490); }
.home-role-btn-provider:hover { box-shadow: 0 8px 20px rgba(8,145,178,0.3); }

/* FEATURES */
.home-features-section { background: #F8FAFF; padding: 5rem 0; }
.home-features-container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; }

.home-features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-top: 3rem;
}

.home-feature-card {
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 16px;
  padding: 2rem;
  transition: all 0.25s ease;
}

.home-feature-card:hover { box-shadow: 0 12px 30px rgba(0,0,0,0.08); transform: translateY(-3px); border-color: #C7D2FE; }

.home-feature-icon-wrap {
  width: 48px; height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.25rem;
}

.home-feature-icon-wrap svg { width: 24px; height: 24px; }
.home-feature-title { font-size: 17px; font-weight: 700; color: #111827; margin: 0 0 8px; }
.home-feature-desc { font-size: 14px; color: #6B7280; line-height: 1.6; margin: 0; }

/* RESPONSIVE */
@media (max-width: 1024px) { .home-features-grid { grid-template-columns: repeat(2, 1fr); } }

@media (max-width: 768px) {
  .home-hero { padding: 3rem 0 4rem; }
  .home-search-wrapper { flex-direction: column; padding: 12px; }
  .home-search-field { width: 100%; border-right: none; border-bottom: 1px solid #E5E7EB; padding: 10px 8px; }
  .home-search-field:last-of-type { border-bottom: none; }
  .home-search-btn { width: 100%; justify-content: center; }
  .home-role-grid { grid-template-columns: 1fr; }
  .home-features-grid { grid-template-columns: 1fr; }
  .home-stats { gap: 1.5rem; flex-wrap: wrap; }
}
```

### 5B. `frontend/src/pages/Home/Home.tsx` — PURA REPLACE KARO

**IMPORTANT**: Logic bilkul same rahega. Sirf JSX structure modernize hoga.

```tsx
// Home page component - Modern Job Portal Landing Page 2026

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './Home.css';

const QUICK_TAGS = [
  { label: 'Remote Jobs', query: 'remote' },
  { label: 'Software Engineer', query: 'software engineer' },
  { label: 'Product Manager', query: 'product manager' },
  { label: 'Data Science', query: 'data scientist' },
  { label: 'Fresher', query: 'fresher' },
  { label: 'MNC Hiring', query: 'mnc' },
];

const FEATURES = [
  {
    iconBg: '#EEF2FF',
    icon: (
      <svg fill="none" stroke="#4F46E5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: 'Verified Companies',
    desc: 'Sirf verified aur trusted companies apply kar sakti hain. No spam, no fake jobs.',
  },
  {
    iconBg: '#ECFEFF',
    icon: (
      <svg fill="none" stroke="#0891B2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'One-Click Apply',
    desc: 'Saved profile se ek click mein apply karo. Cover letter auto-generate hoga.',
  },
  {
    iconBg: '#ECFDF5',
    icon: (
      <svg fill="none" stroke="#059669" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    title: 'Smart Job Alerts',
    desc: 'Aapke profile ke basis par daily job alerts. Kabhi koi opportunity miss mat karo.',
  },
];

const CheckIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

const ArrowRight = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');

  const handleRoleSelection = (role: 'seeker' | 'provider') => {
    if (role === 'seeker') {
      navigate(ROUTES.SEEKER_LOGIN);
    } else {
      navigate(ROUTES.PROVIDER_LOGIN);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (searchLocation) params.set('location', searchLocation);
    navigate(`${ROUTES.JOB_SEARCH}?${params.toString()}`);
  };

  const handleQuickTag = (query: string) => {
    navigate(`${ROUTES.JOB_SEARCH}?search=${encodeURIComponent(query)}`);
  };

  return (
    <>
      <Helmet>
        <title>Naukari — India's #1 Job Portal | Find Your Dream Job</title>
        <meta name="description" content="India's leading job portal. Search from lakhs of jobs, build your profile, and get hired by top companies." />
      </Helmet>

      <Header />

      <div className="home-container">

        {/* ===== HERO ===== */}
        <section className="home-hero">
          <div className="home-hero-glow" />
          <div className="home-hero-container">
            <div className="home-hero-eyebrow">
              <span className="home-hero-eyebrow-dot" />
              🇮🇳 India's Most Trusted Job Portal
            </div>

            <h1 className="home-hero-title">
              Apni{' '}
              <span className="home-hero-title-highlight">Dream Job</span>{' '}
              Dhundho.<br />Aaj Hi.
            </h1>
            <p className="home-hero-subtitle">
              5 lakh+ active jobs · 50,000+ verified companies · Real-time alerts
            </p>

            <form onSubmit={handleSearch}>
              <div className="home-search-wrapper">
                <div className="home-search-field">
                  <svg className="home-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    className="home-search-input"
                    placeholder="Job title, skills, keywords..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="home-search-field">
                  <svg className="home-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  <input
                    type="text"
                    className="home-search-input"
                    placeholder="City, State, or Remote"
                    value={searchLocation}
                    onChange={e => setSearchLocation(e.target.value)}
                  />
                </div>
                <button type="submit" className="home-search-btn">
                  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search Jobs
                </button>
              </div>
            </form>

            <div className="home-quick-tags">
              <span className="home-quick-tags-label">Popular:</span>
              {QUICK_TAGS.map(tag => (
                <button key={tag.query} className="home-quick-tag" onClick={() => handleQuickTag(tag.query)}>
                  {tag.label}
                </button>
              ))}
            </div>

            <div className="home-stats">
              {[
                { number: '5L+', label: 'Active Jobs' },
                { number: '50K+', label: 'Companies' },
                { number: '2Cr+', label: 'Job Seekers' },
                { number: '10L+', label: 'Hires Made' },
              ].map(stat => (
                <div key={stat.label} className="home-stat-item">
                  <span className="home-stat-number">{stat.number}</span>
                  <span className="home-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== ROLE SELECTION ===== */}
        <section className="home-roles-section">
          <div className="home-roles-container">
            <p className="home-section-eyebrow">Get Started</p>
            <h2 className="home-section-title">Aap Kaun Hain?</h2>
            <p className="home-section-desc">Apna role choose karo aur start karo</p>

            <div className="home-role-grid">
              {/* JOB SEEKER */}
              <div className="home-role-card" onClick={() => handleRoleSelection('seeker')}>
                <div className="home-role-icon-box">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="home-role-card-title">Job Seeker</h3>
                <p className="home-role-card-desc">
                  Apna dream job dhundho. Top companies mein apply karo aur career grow karo.
                </p>
                <ul className="home-role-features">
                  {['Lakhs of verified jobs', 'AI-powered job matching', 'Profile strength tracker', 'Instant job alerts'].map(f => (
                    <li key={f} className="home-role-feature-item">
                      <span className="home-role-feature-check"><CheckIcon /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className="home-role-btn" onClick={e => { e.stopPropagation(); handleRoleSelection('seeker'); }}>
                  Job Dhundho <ArrowRight />
                </button>
              </div>

              {/* EMPLOYER */}
              <div className="home-role-card home-role-card-provider" onClick={() => handleRoleSelection('provider')}>
                <div className="home-role-icon-box home-role-icon-box-provider">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="home-role-card-title">Employer / Recruiter</h3>
                <p className="home-role-card-desc">
                  Top talent hire karo. Post jobs, candidates search karo, aur apni team grow karo.
                </p>
                <ul className="home-role-features">
                  {['Post unlimited jobs', 'Smart candidate matching', 'ATS dashboard', 'Interview scheduling'].map(f => (
                    <li key={f} className="home-role-feature-item">
                      <span className="home-role-feature-check"><CheckIcon /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className="home-role-btn home-role-btn-provider" onClick={e => { e.stopPropagation(); handleRoleSelection('provider'); }}>
                  Hire Now <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ===== FEATURES ===== */}
        <section className="home-features-section">
          <div className="home-features-container">
            <p className="home-section-eyebrow">Why Naukari</p>
            <h2 className="home-section-title">Kyun Choose Karein Humein?</h2>
            <p className="home-section-desc">India ke sabse modern aur reliable job portal ka experience karo</p>

            <div className="home-features-grid">
              {FEATURES.map(feature => (
                <div key={feature.title} className="home-feature-card">
                  <div className="home-feature-icon-wrap" style={{ background: feature.iconBg }}>
                    {feature.icon}
                  </div>
                  <h3 className="home-feature-title">{feature.title}</h3>
                  <p className="home-feature-desc">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>

      <Footer />
    </>
  );
};

export default Home;
```

---

## ✅ STEP 6: Job Cards & Dashboard Common CSS
### File: `frontend/src/styles/index.css` ke end mein APPEND karo

```css
/* ======= JOB CARDS ======= */
.job-card {
  background: white;
  border: 1.5px solid #E5E7EB;
  border-radius: 14px;
  padding: 1.5rem;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.job-card:hover {
  border-color: #4F46E5;
  box-shadow: 0 8px 25px rgba(79, 70, 229, 0.1);
  transform: translateY(-2px);
}

.job-card-title { font-size: 16px; font-weight: 700; color: #111827; margin: 0 0 2px; }
.job-card-company { font-size: 14px; color: #4F46E5; font-weight: 500; margin: 0; }
.job-card-salary { font-size: 14px; font-weight: 600; color: #059669; }

.job-card-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  background: #F3F4F6;
  border-radius: 100px;
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

/* ======= STATUS BADGES ======= */
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 100px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}
.status-applied     { background: #EEF2FF; color: #4F46E5; }
.status-viewed      { background: #ECFEFF; color: #0891B2; }
.status-shortlisted { background: #ECFDF5; color: #059669; }
.status-rejected    { background: #FEF2F2; color: #DC2626; }
.status-interview   { background: #FFFBEB; color: #D97706; }
.status-offered     { background: #F0FDF4; color: #16A34A; }

/* ======= DASHBOARD ======= */
.dashboard-page { background: #F8FAFF; min-height: 100vh; }
.dashboard-container { max-width: 1280px; margin: 0 auto; padding: 2rem 1.5rem; }

.dashboard-welcome {
  background: linear-gradient(135deg, #1E1B4B 0%, #312E81 100%);
  border-radius: 20px;
  padding: 2rem 2.5rem;
  color: white;
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.dashboard-welcome-title { font-size: 24px; font-weight: 800; margin: 0 0 4px; }
.dashboard-welcome-sub { font-size: 14px; color: rgba(255,255,255,0.65); margin: 0; }

.dashboard-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.dashboard-stat-card {
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 14px;
  padding: 1.25rem 1.5rem;
  transition: all 0.2s ease;
}

.dashboard-stat-card:hover { box-shadow: 0 8px 20px rgba(0,0,0,0.07); transform: translateY(-2px); }
.dashboard-stat-label { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #9CA3AF; margin: 0 0 8px; }
.dashboard-stat-value { font-size: 28px; font-weight: 800; color: #111827; margin: 0; line-height: 1; }

.dashboard-section {
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.dashboard-section-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #F3F4F6;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dashboard-section-title { font-size: 15px; font-weight: 700; color: #111827; margin: 0; }
.dashboard-section-link { font-size: 13px; font-weight: 600; color: #4F46E5; text-decoration: none; }
.dashboard-section-body { padding: 1rem 1.5rem; }

/* Profile Strength Bar */
.profile-strength-bar { height: 8px; background: #F3F4F6; border-radius: 100px; overflow: hidden; }
.profile-strength-fill {
  height: 100%;
  border-radius: 100px;
  background: linear-gradient(90deg, #4F46E5, #06B6D4);
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

@media (max-width: 1024px) { .dashboard-stats-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) {
  .dashboard-stats-grid { grid-template-columns: 1fr 1fr; }
  .dashboard-welcome { flex-direction: column; padding: 1.5rem; }
}
```

---

## ✅ STEP 7: Typography Root Update
### File: `frontend/src/styles/typography.css`

> **`:root` block ko FIND karo aur replace karo:**

```css
:root {
  --font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', source-code-pro, Menlo, Monaco, Consolas, monospace;
}

body {
  font-family: var(--font-primary);
  letter-spacing: -0.01em;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

---

## 🔚 Final Verification Checklist (Agent Yeh Check Kare)

```
[ ] Inter font load ho raha hai — Chrome DevTools > Network > filter "inter" > check
[ ] Home page pe search bar visible hai — browse /
[ ] Search bar mein text type karne pe /jobs/search par navigate hota hai
[ ] Homepage role cards hover pe lift + purple border dikh raha hai
[ ] Header sticky hai + blur effect hai scroll karne par
[ ] Footer dark background aur proper grid hai
[ ] "Browse Jobs" aur "Companies" links header mein hain (unauthenticated)
[ ] Mobile view (< 768px) mein search bar vertical stack mein hai
[ ] Dashboard stats 2x2 grid hain mobile par
[ ] Form inputs pe focus purple ring dikhti hai
[ ] Existing routes — /seeker/login, /provider/login, /jobs/search — kaam kar rahe hain
[ ] Console mein koi React / TypeScript error nahi hai
[ ] Existing authentication (login/logout) flow kaam kar raha hai
```

---

## 🚫 Kya NAHI Karna (Critical Rules)

| ❌ Mat Karo | ✅ Karo |
|---|---|
| `navigate`, `dispatch`, `useSelector` modify karna | Sirf className ya JSX structure change karo |
| Existing route paths change karna | Routes.ts bilkul as-is rehni chahiye |
| `npm install` naye packages | Sirf existing packages use karo |
| Existing API service calls change karna | CSS aur JSX only |
| `ProtectedRoute` ya `RoleProtectedRoute` ko touch karna | Wrapper components safe chhodo |
| TypeScript interfaces delete karna | Naye add kar sakte ho |
