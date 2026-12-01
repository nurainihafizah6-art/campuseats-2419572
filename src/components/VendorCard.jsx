import { Link } from "react-router";

function VendorCard({ vendor }) {
  return (
    <Link to={`/vendor/${vendor.id}`} className="vendor-card-link">
      <div className="vendor-card">
        <h3>{vendor.name}</h3>

        {vendor.description && <p>{vendor.description}</p>}

        <p
          style={{
            color: vendor.isOpen ? "#15803d" : "#dc2626",
            fontWeight: 600,
            fontSize: "14px",
            marginTop: "8px",
          }}
        >
          ● {vendor.isOpen ? "Open" : "Closed"}
        </p>
      </div>
    </Link>
  );
}

export default VendorCard;
