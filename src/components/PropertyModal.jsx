import { useState, useEffect, useCallback } from "react";
import { generatePropertySummary } from "../lib/openrouter";

const AMENITY_ICONS = {
  "Swimming Pool": "🏊",
  Pool: "🏊",
  Gym: "💪",
  Gymnasium: "💪",
  Parking: "🚗",
  "24/7 Security": "🔐",
  Security: "🔐",
  "Power Backup": "⚡",
  Metro: "🚇",
  Garden: "🌿",
  School: "🏫",
  "Smart Home": "🏠",
  Clubhouse: "🏛",
  Spa: "💆",
  "Tennis Court": "🎾",
  "Home Theatre": "🎬",
  "EV Charging": "⚡",
  Concierge: "🛎",
  WiFi: "📶",
  Cafeteria: "☕",
};

function getAmenityIcon(amenity) {
  for (const [key, icon] of Object.entries(AMENITY_ICONS)) {
    if (amenity.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  return "✦";
}

export default function PropertyModal({ property, userQuery, parsedFilters, onClose }) {
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(null);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Typewriter effect
  useEffect(() => {
    if (!summary) return;

    setIsTyping(true);
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      if (i < summary.length) {
        setDisplayedText(summary.slice(0, i + 1));
        i++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 18);

    return () => clearInterval(interval);
  }, [summary]);

  // Fetch AI summary
  const fetchSummary = useCallback(async () => {
    if (!userQuery) {
      setSummary("Search for a property using natural language to get a personalised AI summary here.");
      setSummaryLoading(false);
      return;
    }

    try {
      setSummaryLoading(true);
      setSummaryError(null);
      const text = await generatePropertySummary(property, userQuery, parsedFilters);
      setSummary(text);
    } catch (err) {
      setSummaryError("Could not generate summary. Check your API key or try again.");
      console.error(err);
    } finally {
      setSummaryLoading(false);
    }
  }, [property, userQuery, parsedFilters]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const isReady = property.possession === "Ready to Move";

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Property details for ${property.title}`}
    >
      <div className="modal" id={`modal-${property.id}`}>
        {/* Hero Image */}
        <div style={{ position: "relative" }}>
          <img
            className="modal__image"
            src={property.thumbnail}
            alt={`${property.title} — 360° View`}
          />
          <div className="modal__image-overlay" />

          {/* Close button */}
          <button
            id="modal-close-btn"
            className="modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>

          {/* Overlaid badges */}
          <div style={{
            position: "absolute", bottom: 20, left: 24,
            display: "flex", gap: 8, alignItems: "center"
          }}>
            <div className="vr-badge">
              <div className="vr-badge__dot" />
              360° Tour Available
            </div>
            <div className={`possession-pill ${isReady ? "ready" : "under"}`}
              style={{ backdropFilter: "blur(8px)", background: isReady ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.5)" }}>
              {isReady ? "✓ Ready to Move" : "🔨 Under Construction"}
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="modal__body">
          {/* Header */}
          <div className="modal__header">
            <div>
              <h2 className="modal__title">{property.title}</h2>
              <div className="modal__location">
                <span>📍</span>
                <span>{property.location}</span>
                <span style={{ color: "var(--text-muted)", margin: "0 4px" }}>·</span>
                <span>🏗 {property.builder}</span>
                <span style={{ color: "var(--text-muted)", margin: "0 4px" }}>·</span>
                <span>⭐ {property.rating}</span>
              </div>
            </div>
            <div className="modal__price">
              <div className="modal__price-value">₹{property.price}L</div>
              <div className="modal__price-label">
                ≈ ₹{Math.round((property.price * 100000) / property.area).toLocaleString()} / sq ft
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="modal__stats-grid">
            <div className="modal__stat">
              <div className="modal__stat-icon">🛏</div>
              <div className="modal__stat-value">{property.bhk} BHK</div>
              <div className="modal__stat-label">Bedrooms</div>
            </div>
            <div className="modal__stat">
              <div className="modal__stat-icon">📐</div>
              <div className="modal__stat-value">{property.area.toLocaleString()}</div>
              <div className="modal__stat-label">Sq Ft</div>
            </div>
            <div className="modal__stat">
              <div className="modal__stat-icon">🧭</div>
              <div className="modal__stat-value">{property.facing}</div>
              <div className="modal__stat-label">Facing</div>
            </div>
            <div className="modal__stat">
              <div className="modal__stat-icon">🏢</div>
              <div className="modal__stat-value">{property.floor}</div>
              <div className="modal__stat-label">Floor</div>
            </div>
          </div>

          {/* AI Summary */}
          <div className="ai-summary" id={`ai-summary-${property.id}`}>
            <div className="ai-summary__header">
              <div className="ai-summary__icon">🤖</div>
              <div>
                <div className="ai-summary__label">AI Match Analysis</div>
                <div className="ai-summary__sublabel">
                  Powered by Gemma 3 27B via OpenRouter
                </div>
              </div>
            </div>

            {summaryLoading ? (
              <div className="ai-summary__loading">
                <div className="dots" style={{ display: "flex", gap: "6px" }}>
                  {[0,1,2].map(i => (
                    <div key={i} className="dot"
                      style={{
                        width: 7, height: 7, borderRadius: "50%",
                        background: "var(--amber-500)",
                        animation: "bounce-dot 1.2s infinite",
                        animationDelay: `${i * 0.2}s`
                      }}
                    />
                  ))}
                </div>
                Generating personalised analysis…
              </div>
            ) : summaryError ? (
              <div className="ai-summary__error">⚠️ {summaryError}</div>
            ) : (
              <p className={`ai-summary__text ${isTyping ? "typing-cursor" : ""}`}>
                {displayedText}
              </p>
            )}
          </div>

          {/* Match Reasons from ranking */}
          {property.matchReasons && property.matchReasons.length > 0 && (
            <div style={{ marginBottom: "24px" }}>
              <p className="modal__section-title">Why It Matches Your Search</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {property.matchReasons.map((reason, i) => (
                  <span key={i} className="filter-chip">
                    <span className="filter-chip__icon">✓</span>
                    {reason}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Amenities */}
          <div className="modal__amenities">
            <p className="modal__section-title">Amenities & Features</p>
            <div className="amenities-grid">
              {property.amenities.map((amenity, i) => (
                <span key={i} className="amenity-tag">
                  <span>{getAmenityIcon(amenity)}</span>
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Highlights */}
          <div>
            <p className="modal__section-title">Key Highlights</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {property.highlights.map((h, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  fontSize: "0.9rem", color: "var(--text-secondary)"
                }}>
                  <span style={{ color: "var(--amber-500)", fontSize: "12px" }}>◆</span>
                  {h}
                </div>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div style={{
            display: "flex", gap: "12px", marginTop: "28px",
            paddingTop: "24px", borderTop: "1px solid var(--border-subtle)"
          }}>
            <button
              id={`schedule-visit-${property.id}`}
              style={{
                flex: 1, padding: "14px",
                background: "var(--accent-gradient)",
                border: "none", borderRadius: "var(--radius-md)",
                color: "#fff", fontFamily: "Outfit, sans-serif",
                fontWeight: 700, fontSize: "0.95rem",
                cursor: "pointer", transition: "all 0.2s ease",
                boxShadow: "0 4px 20px rgba(245,158,11,0.3)"
              }}
              onClick={() => alert("Schedule a 360° VR walkthrough — feature coming soon!")}
            >
              🎥 Schedule 360° Tour
            </button>
            <button
              id={`contact-btn-${property.id}`}
              style={{
                flex: 1, padding: "14px",
                background: "transparent",
                border: "1.5px solid var(--border-accent)",
                borderRadius: "var(--radius-md)",
                color: "var(--amber-400)", fontFamily: "Outfit, sans-serif",
                fontWeight: 600, fontSize: "0.95rem",
                cursor: "pointer", transition: "all 0.2s ease"
              }}
              onClick={() => alert("Contact builder — feature coming soon!")}
            >
              📞 Contact Builder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
