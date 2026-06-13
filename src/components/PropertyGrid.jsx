import PropertyCard from "./PropertyCard";

export default function PropertyGrid({ properties, onCardClick, query }) {
  if (!properties || properties.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🏠</div>
        <h3>No properties found</h3>
        <p>Try adjusting your search — e.g. remove the price limit or change the sector.</p>
      </div>
    );
  }

  return (
    <div className="property-grid" role="list" aria-label="Property listings">
      {properties.map((property, index) => (
        <PropertyCard
          key={property.id}
          property={property}
          onClick={onCardClick}
          index={index}
        />
      ))}
    </div>
  );
}
