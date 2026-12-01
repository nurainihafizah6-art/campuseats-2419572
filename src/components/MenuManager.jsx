import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
  updateItemPopularity,
} from "../services/vendors.js";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: "",
  photoUrl: "",
};

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], []);

  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const [popularityValues, setPopularityValues] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  async function handleAdd(e) {
    e.preventDefault();

    const price = Number(values.price);

    if (!values.name.trim() || !(price > 0)) {
      return setError("Name and a price above 0 are required.");
    }

    setError("");

    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        price,
      });

      setValues(EMPTY);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSavePopularity(item) {
    const rawValue = popularityValues[item.id] ?? String(item.popularity ?? 0);

    const popularity = Number(rawValue);

    setError("");
    setMessage("");

    if (
      String(rawValue).trim() === "" ||
      !Number.isInteger(popularity) ||
      popularity < 0
    ) {
      return setError("Popularity must be a non-negative whole number.");
    }

    try {
      await updateItemPopularity(vendorId, item.id, popularity);

      setPopularityValues((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });

      setMessage(`${item.name} popularity updated successfully.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="dash-grid">
      <div>
        {message && (
          <p role="status" style={{ color: "#15803d" }}>
            {message}
          </p>
        )}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <ul className="card cart-list">
          {menu.map((item) => (
            <li
              key={item.id}
              className="cart-line"
              style={{ flexWrap: "wrap" }}
            >
              <p className="cart-name">
                {item.name} · RM {Number(item.price).toFixed(2)}
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(e) =>
                    setItemAvailable(vendorId, item.id, e.target.checked)
                  }
                />{" "}
                Available
              </label>
              <button
                type="button"
                className="link danger"
                onClick={() => deleteMenuItem(vendorId, item.id)}
              >
                Delete
              </button>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  width: "100%",
                  flexWrap: "wrap",
                  marginTop: "8px",
                }}
              >
                <label htmlFor={`popularity-${item.id}`}>⭐ Popularity:</label>

                <input
                  id={`popularity-${item.id}`}
                  type="number"
                  min="0"
                  step="1"
                  value={popularityValues[item.id] ?? item.popularity ?? 0}
                  onChange={(e) =>
                    setPopularityValues((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                  style={{ width: "85px" }}
                />

                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => handleSavePopularity(item)}
                >
                  Save
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>

        {["name", "description", "price", "category", "photoUrl"].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f === "photoUrl" ? "Photo link (optional)" : f}
            type={f === "price" ? "number" : "text"}
            value={values[f]}
            onChange={handleChange}
          />
        ))}

        <button type="submit" className="btn">
          Add item
        </button>
      </form>
    </div>
  );
}

export default MenuManager;
