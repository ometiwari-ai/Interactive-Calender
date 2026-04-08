# 🗓 Wall Calendar - Interactive Frontend Challenge

A premium, interactive wall calendar component built with **React**, **Vite**, and **Framer Motion**. This project was designed to translate a physical wall calendar aesthetic into a highly functional and responsive web component.

## ✨ Key Features

- **Physical Wall Aesthetic**: Features a realistic wall-hanging design with a nail, wire, and spiral ring binders. 
- **Hero Imagery**: Dynamic top-section images that anchor the calendar's visual hierarchy.
- **Interactive Day Range Selector**: Seamlessly select start and end dates with clear visual states (Start, End, and Range).
- **Integrated Note System**: 
  - **Monthly Memos**: Space for general monthly reminders.
  - **Contextual Notes**: Attach specific notes to individual days or selected date ranges.
- **"Flip Page" Animation**: 3D rotation effects that emulate flipping a physical calendar page when changing months.
- **Theme Switching**: Multiple curated color palettes (Ocean, Forest, Amber, Rose) with matching imagery.
- **Responsive Layout**: 
  - **Desktop**: Side-by-side arrangement for optimal use of horizontal space.
  - **Mobile**: Gracefully collapses to a vertical stack while maintaining full usability.
- **Data Persistence**: Uses `localStorage` to save your notes across sessions.

## 🛠 Tech Stack

- **Framework**: React 19 (Vite)
- **Animation**: Framer Motion & CSS Keyframes for complex 3D transforms.
- **Icons**: Lucide React
- **Date Handling**: Native Date object with custom helper functions for grid generation.
- **Styling**: Vanilla CSS with CSS Variables for theme management.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```

## 📐 Design Decisions

- **Aesthetics**: Chose a light-themed, paper-textured background to contrast with modern, vibrant theme accents (Ocean Blue, Forest Green, etc.).
- **UX**: Implemented a "swing" animation on month change to add a sense of physics and weight to the "hanging" calendar.
- **Responsiveness**: Used CSS Grid with flexible fractions and media queries to ensure the calendar remains readable on small screens without losing its identity.

---
*Created as part of an Interactive Calendar Frontend Challenge.*
