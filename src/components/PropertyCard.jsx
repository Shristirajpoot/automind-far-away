export default function PropertyCard({ property, onClick, index }) {
  const scorePercent = Math.min(100, Math.max(0, ((property.score || 0) / 100) * 100));
  const isReady = property.possession === "Ready to Move";

  return (
    <article
      className="property-card"
      onClick={() => onClick(property)}
      style={{ animationDelay: `${index * 80}ms` }}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${property.title}`}
      onKeyDown={(e) => e.key === "Enter" && onClick(property)}
      id={`property-card-${property.id}`}
    >
      {/* Image */}
      <div className="property-card__image-wrap">
        <img
          className="property-card__image"
          src={property.thumbnail}
          alt={`${property.title} — 360° property view`}
          loading="lazy"
        />
        <div className="property-card__image-overlay" />

        {/* 360° badge */}
        <div className="vr-badge">
          <div className="vr-badge__dot" />
          360° Tour
        </div>

        {/* Rating */}
        <div className="rating-badge">
          ⭐ {property.rating}
        </div>

        {/* Price */}
        <div className="price-tag">₹{property.price} L</div>

        {/* Match score bar */}
        {property.score !== undefined && (
          <div
            className="score-bar"
            style={{ width: `${scorePercent}%` }}
            title={`Match score: ${property.score}`}
          />
        )}
      </div>

      {/* Body */}
      <div className="property-card__body">
        <h3 className="property-card__title">{property.title}</h3>

        <div className="property-card__location">
          <span>📍</span>
          <span>{property.location}</span>
        </div>

        {/* Stats */}
        <div className="property-card__stats">
          <div className="stat-pill">
            🛏 <span>{property.bhk}BHK</span>
          </div>
          <div className="stat-pill">
            📐 <span>{property.area.toLocaleString()} sq ft</span>
          </div>
          <div className="stat-pill">
            🧭 <span>{property.facing}</span>
          </div>
          <div className="stat-pill">
            🏢 <span>{property.floor}</span>
          </div>
        </div>

        {/* Match Badge */}
        <div className="match-badge">
          <span className="match-badge__icon">✨</span>
          <span>{property.badge}</span>
        </div>

        {/* CTA row */}
        <div className="property-card__cta">
          <span className="cta-link">
            View Details →
          </span>
          <span className={`possession-pill ${isReady ? "ready" : "under"}`}>
            {isReady ? "✓ Ready" : "🔨 Under Construction"}
          </span>
        </div>
      </div>
    </article>
  );
}
