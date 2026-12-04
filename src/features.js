// Personal feature: Sort by Price or Popularity
// Matric number: 2419572

export function sortMenu(items, sortBy = "default") {
  const sortedItems = [...items];

  if (sortBy === "price") {
    return sortedItems.sort((a, b) => a.price - b.price);
  }

  if (sortBy === "price-desc") {
    return sortedItems.sort((a, b) => b.price - a.price);
  }

  if (sortBy === "popularity") {
    return sortedItems.sort(
      (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
    );
  }

  return sortedItems;
}
