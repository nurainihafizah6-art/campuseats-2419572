import { describe, it, expect } from "vitest";
import { sortMenu } from "../features.js";

const items = [
  {
    id: "1",
    name: "Double Beef Burger",
    price: 13,
    popularity: 80,
  },
  {
    id: "2",
    name: "Classic Chicken Burger",
    price: 8,
    popularity: 85,
  },
  {
    id: "3",
    name: "Nasi Lemak Burger",
    price: 9.5,
    popularity: 95,
  },
];

describe("Personal feature: Sort by Price or Popularity", () => {
  it("sorts menu items by price from low to high", () => {
    const result = sortMenu(items, "price");

    expect(result.map((item) => item.price)).toEqual([8, 9.5, 13]);
  });

  it("sorts menu items by popularity from high to low", () => {
    const result = sortMenu(items, "popularity");

    expect(result.map((item) => item.popularity)).toEqual([95, 85, 80]);
  });

  it("does not modify the original menu array", () => {
    const original = items.map((item) => ({ ...item }));

    const result = sortMenu(items, "price");

    expect(items).toEqual(original);
    expect(result).not.toBe(items);
  });
});
