export const BASE_URL = "http://localhost:8080/api";

async function request(endpoint) {
  const url = `${BASE_URL}${endpoint}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request lỗi: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("[API] Không thể tải dữ liệu:", { url, error });
    throw error;
  }
}

export const itemAPI = {
  getAll: () => request("/items"),
};

export const categoryAPI = {
  getAll: () => request("/categories"),
};

const CATALOG_TTL = 1000 * 60 * 5;

export async function getCatalog() {
  const cachedItems = JSON.parse(localStorage.getItem("items") || "null");
  const cachedCategories = JSON.parse(
    localStorage.getItem("categories") || "null",
  );

  if (
    cachedItems?.timestamp &&
    cachedCategories?.timestamp &&
    Date.now() - cachedItems.timestamp < CATALOG_TTL &&
    Date.now() - cachedCategories.timestamp < CATALOG_TTL
  ) {
    return {
      items: cachedItems.data,
      categories: cachedCategories.data,
    };
  }

  const [itemsResponse, categoriesResponse] = await Promise.all([
    itemAPI.getAll(),
    categoryAPI.getAll(),
  ]);
  const items = itemsResponse.data || [];
  const categories = categoriesResponse.data || [];
  const timestamp = Date.now();

  localStorage.setItem("items", JSON.stringify({ data: items, timestamp }));
  localStorage.setItem(
    "categories",
    JSON.stringify({ data: categories, timestamp }),
  );

  return { items, categories };
}
