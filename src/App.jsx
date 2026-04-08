import { useState, useRef, useCallback, useEffect } from "react";

/* ─── Constants ─────────────────────────────────────────── */
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TODAY = new Date();

const HOLIDAYS = {
  "1-1": "New Year's Day", "1-26": "Republic Day", "3-14": "Holi",
  "4-14": "Ambedkar Jayanti", "8-15": "Independence Day",
  "10-2": "Gandhi Jayanti", "10-24": "Dussehra", "11-1": "Diwali", "12-25": "Christmas"
};

const THEMES = {
  ocean: {
    accent: "#1a9fd4", accentDark: "#0e7aaa", accentLight: "#d6f0fa",
    rangeColor: "#c8eaf6",
    heroUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&q=80",
    heroAlt: "Snowy mountain"
  },
  forest: {
    accent: "#2d8a5a", accentDark: "#1e6040", accentLight: "#d4f0e3",
    rangeColor: "#c0e8d4",
    heroUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=900&q=80",
    heroAlt: "Forest"
  },
  amber: {
    accent: "#c07b20", accentDark: "#8f5a10", accentLight: "#fef0d8",
    rangeColor: "#fae3b4",
    heroUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80",
    heroAlt: "Desert sunset"
  },
  rose: {
    accent: "#c0435a", accentDark: "#8f2e3e", accentLight: "#fde8ec",
    rangeColor: "#f9ccd4",
    heroUrl: "https://images.unsplash.com/photo-1490750967868-88df5691166a?w=900&q=80",
    heroAlt: "Rose field"
  },
};

/* ─── Helpers ────────────────────────────────────────────── */
const isSame = (a, b) =>
  a && b && a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const dateKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const inRange = (dt, start, end) => {
  if (!start || !end) return false;
  const lo = start <= end ? start : end;
  const hi = start <= end ? end : start;
  return dt > lo && dt < hi;
};

const getMonthCells = (year, month) => {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  let dow = (first.getDay() + 6) % 7; // Mon=0
  const cells = [];
  // prev month fill
  for (let i = 0; i < dow; i++) {
    cells.push({ date: new Date(year, month, 1 - (dow - i)), outside: true });
  }
  for (let d = 1; d <= last.getDate(); d++) {
    cells.push({ date: new Date(year, month, d), outside: false });
  }
  // next month fill
  let nd = 1;
  while (cells.length % 7 !== 0) {
    cells.push({ date: new Date(year, month + 1, nd++), outside: true });
  }
  return cells;
};

/* ─── Main Component ─────────────────────────────────────── */
export default function App() {
  const [year, setYear] = useState(TODAY.getFullYear());
  const [month, setMonth] = useState(TODAY.getMonth());
  const [themeKey, setThemeKey] = useState("ocean");
  const [startDate, setStart] = useState(null);
  const [endDate, setEnd] = useState(null);
  const [hoverDate, setHover] = useState(null);
  const [selecting, setSelecting] = useState(false);
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('calendar_month_notes');
    return saved ? JSON.parse(saved) : {};
  });
  const [rangeNotes, setRangeNotes] = useState(() => {
    const saved = localStorage.getItem('calendar_range_notes');
    return saved ? JSON.parse(saved) : {};
  });
  const [flipping, setFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState("next");
  const [swingAnim, setSwingAnim] = useState(false);
  const flipTimeoutRef = useRef(null);
  const theme = THEMES[themeKey];

  useEffect(() => {
    localStorage.setItem('calendar_month_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('calendar_range_notes', JSON.stringify(rangeNotes));
  }, [rangeNotes]);

  /* ─── Month navigation with flip ─────────────────────── */
  const changeMonth = useCallback((dir) => {
    if (flipping) return;
    setFlipDir(dir > 0 ? "next" : "prev");
    setFlipping(true);
    setSwingAnim(true);
    clearTimeout(flipTimeoutRef.current);
    flipTimeoutRef.current = setTimeout(() => {
      setMonth(m => {
        const nm = m + dir;
        if (nm < 0) { setYear(y => y - 1); return 11; }
        if (nm > 11) { setYear(y => y + 1); return 0; }
        return nm;
      });
      setFlipping(false);
      setTimeout(() => setSwingAnim(false), 800);
    }, 420);
  }, [flipping]);

  /* ─── Date selection ──────────────────────────────────── */
  const handleDayClick = (dt) => {
    if (!startDate || (startDate && endDate)) {
      setStart(dt); setEnd(null); setSelecting(true);
    } else {
      if (isSame(startDate, dt)) { setStart(null); setSelecting(false); return; }
      setEnd(dt); setSelecting(false);
    }
  };

  const handleDayHover = (dt) => {
    if (selecting && startDate) setHover(dt);
  };

  const clearSel = () => { setStart(null); setEnd(null); setSelecting(false); setHover(null); };

  /* ─── Note helpers ────────────────────────────────────── */
  const monthNoteKey = `${year}-${month}`;
  const getMonthNote = (i) => (notes[monthNoteKey] || [])[i] || "";
  const setMonthNote = (i, val) => {
    setNotes(prev => {
      const arr = [...(prev[monthNoteKey] || [])];
      arr[i] = val;
      return { ...prev, [monthNoteKey]: arr };
    });
  };

  const rangeKey = (() => {
    const s = startDate, e = endDate || hoverDate;
    if (!s) return null;
    if (!e || isSame(s, e)) return `day-${dateKey(s)}`;
    const lo = s <= e ? s : e, hi = s <= e ? e : s;
    return `range-${dateKey(lo)}-${dateKey(hi)}`;
  })();

  const cells = getMonthCells(year, month);
  const previewEnd = endDate || (selecting ? hoverDate : null);
  const rings = Array.from({ length: 13 });

  return (
    <div style={{
      "--accent": theme.accent,
      "--accent-dark": theme.accentDark,
      "--accent-light": theme.accentLight,
      "--range-color": theme.rangeColor,
      width: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center"
    }}>
      {/* Wall nail + wire */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 0 }}>
        <div className="wall-nail" />
        <div className="nail-shadow" />
        <div className="nail-wire" />
      </div>

      {/* Calendar outer — swing wrapper */}
      <div
        className={`calendar-outer ${swingAnim ? (flipDir === "next" ? "swing-next" : "swing-prev") : ""}`}
      >
        {/* Rings */}
        <div className="rings-row">
          {rings.map((_, i) => <div key={i} className="ring" />)}
        </div>

        {/* Flip container */}
        <div
          className={`page-flip-container ${
            flipping ? (flipDir === "next" ? "flip-page-exit-next" : "flip-page-exit-prev") : ""
          }`}
        >
          <div className="cal-card">
            {/* Hero */}
            <div className="hero">
              <img
                key={themeKey}
                className="hero-img"
                src={theme.heroUrl}
                alt={theme.heroAlt}
              />
              <div className="hero-gradient" />
              <div className="hero-chevron hero-chevron-1" />
              <div className="hero-chevron hero-chevron-2" />
              <div className="hero-month-block">
                <span className="hero-year-text">{year}</span>
                <span className="hero-month-text">{MONTHS[month]}</span>
              </div>

              {/* Theme swatches */}
              <div className="theme-row">
                {Object.entries(THEMES).map(([key, t]) => (
                  <div
                    key={key}
                    className={`theme-swatch${themeKey === key ? " active" : ""}`}
                    style={{ background: t.accent }}
                    onClick={() => setThemeKey(key)}
                    title={key.charAt(0).toUpperCase() + key.slice(1)}
                  />
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="cal-body">
              {/* Notes */}
              <div className="notes-panel">
                <div className="notes-label">Notes</div>
                {[0, 1, 2, 3, 4].map(i => (
                  <input
                    key={`${monthNoteKey}-${i}`}
                    className="note-input"
                    type="text"
                    placeholder={`Memo ${i + 1}…`}
                    value={getMonthNote(i)}
                    onChange={e => setMonthNote(i, e.target.value)}
                  />
                ))}

                {startDate && (
                  <div className="range-note-box">
                    <div className="range-note-label">
                      {endDate && !isSame(startDate, endDate) ? "Range note" : "Day note"}
                    </div>
                    <div className="range-note-sub">
                      {endDate && !isSame(startDate, endDate)
                        ? `${startDate.getDate()} ${MONTHS[startDate.getMonth()].slice(0, 3)} – ${endDate.getDate()} ${MONTHS[endDate.getMonth()].slice(0, 3)}`
                        : `${startDate.getDate()} ${MONTHS[startDate.getMonth()]}`
                      }
                    </div>
                    <textarea
                      className="range-note-ta"
                      placeholder="Type your note…"
                      value={rangeKey ? (rangeNotes[rangeKey] || "") : ""}
                      onChange={e => setRangeNotes(p => ({ ...p, [rangeKey]: e.target.value }))}
                    />
                    <button className="clear-link" onClick={clearSel}>Clear selection</button>
                  </div>
                )}
              </div>

              {/* Grid panel */}
              <div className="grid-panel">
                <div className="nav-row">
                  <button className="nav-btn" onClick={() => changeMonth(-1)} aria-label="Previous month">←</button>
                  <span className="nav-month-name">{MONTHS[month]} {year}</span>
                  <button className="nav-btn" onClick={() => changeMonth(1)} aria-label="Next month">→</button>
                </div>

                <div className="weekday-row">
                  {WEEKDAYS.map((d, i) => (
                    <div key={d} className={`weekday-cell${i >= 5 ? " is-weekend" : ""}`}>{d}</div>
                  ))}
                </div>

                <div className="days-grid">
                  {cells.map((cell, idx) => {
                    const { date: dt, outside } = cell;
                    const dow = dt.getDay();
                    const isWeekend = dow === 0 || dow === 6;
                    const isToday = isSame(dt, TODAY);
                    const isStart = isSame(dt, startDate);
                    const isEnd = isSame(dt, endDate);
                    const inR = inRange(dt, startDate, previewEnd);
                    const holiday = HOLIDAYS[`${dt.getMonth() + 1}-${dt.getDate()}`];

                    // Range cap logic
                    const colIdx = idx % 7;
                    const prevInR = idx > 0 && (inRange(cells[idx - 1].date, startDate, previewEnd) || isSame(cells[idx - 1].date, startDate));
                    const nextInR = idx < cells.length - 1 && (inRange(cells[idx + 1].date, startDate, previewEnd) || isSame(cells[idx + 1].date, endDate));

                    let rangeCapLeft = inR && (colIdx === 0 || !prevInR);
                    let rangeCapRight = inR && (colIdx === 6 || !nextInR);

                    const startExtendsRight = isStart && previewEnd && startDate <= previewEnd && !isSame(startDate, previewEnd);
                    const endExtendsLeft = isEnd && startDate && startDate <= endDate && !isSame(startDate, endDate);

                    const cls = [
                      "day-cell",
                      outside ? "day-outside" : "",
                      !outside && isWeekend ? "day-weekend" : "",
                      isToday && !outside ? "day-today" : "",
                      isStart ? "day-start" : "",
                      isEnd ? "day-end" : "",
                      inR ? "day-in-range" : "",
                      rangeCapLeft ? "range-cap-left" : "",
                      rangeCapRight ? "range-cap-right" : "",
                      startExtendsRight ? "range-extends-right" : "",
                      endExtendsLeft ? "range-extends-left" : "",
                    ].filter(Boolean).join(" ");

                    return (
                      <div
                        key={idx}
                        className={cls}
                        onClick={() => !outside && handleDayClick(dt)}
                        onMouseEnter={() => !outside && handleDayHover(dt)}
                        onMouseLeave={() => setHover(null)}
                        title={holiday || ""}
                      >
                        {dt.getDate()}
                        {holiday && <span className="holiday-pip" />}
                      </div>
                    );
                  })}
                </div>

                <div className="sel-hint">
                  {!startDate && "Click a date to start selection"}
                  {startDate && !endDate && "Click another date to complete range"}
                  {startDate && endDate && "Click any date to start a new selection"}
                </div>

                <div className="legend-row">
                  <div className="legend-item">
                    <div className="legend-dot" style={{ background: theme.accent }} />
                    <span>Selected</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot" style={{ background: theme.rangeColor, border: `1px solid ${theme.accentLight}` }} />
                    <span>In range</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot" style={{ background: "#e05a4a" }} />
                    <span>Holiday</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot" style={{ background: theme.accent, border: "2px solid #fff", outline: `1px solid ${theme.accent}` }} />
                    <span>Today</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Page curl */}
            <div className="page-curl" />
          </div>
        </div>
      </div>
    </div>
  );
}
