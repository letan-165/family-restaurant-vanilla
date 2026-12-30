import { getCatalog } from "./api.js";

export async function loadMenus() {
  const container = document.getElementById("menu-list");

  const spinner = createSpinner();
  container.appendChild(spinner);

  try {
    const { categories, items } = await getCatalog();
    renderMenu(categories, items, "menu-list");
  } catch (error) {
    console.error("[MENU] Lỗi khi tải dữ liệu menu:", error);
  } finally {
    spinner.remove();
  }
}

function createSpinner() {
  const div = document.createElement("div");
  div.classList.add(
    "d-flex",
    "justify-content-center",
    "align-items-center",
    "my-3",
  );
  div.innerHTML = `
    <div class="spinner-border text-brown" role="status">
      <span class="visually-hidden">Đang tải...</span>
    </div>
  `;
  return div;
}

function renderMenu(categories, items, containerId) {
  const container = document.getElementById(containerId);

  const visibleItems = (items || []).filter(
    (item) =>
      String(item.status || "available")
        .trim()
        .toLowerCase() !== "hidden",
  );

  if (visibleItems.length === 0) {
    container.innerHTML = `<p class="text-center text-muted">Không có món nào để hiển thị.</p>`;
    return;
  }

  const categoryMap = new Map(
    categories.map((category) => [category.id, category]),
  );
  const groupedItems = new Map();

  visibleItems.forEach((item) => {
    if (!groupedItems.has(item.category)) groupedItems.set(item.category, []);
    groupedItems.get(item.category).push(item);
  });

  const sortedCategories = [...groupedItems.keys()]
    .map(
      (id) =>
        categoryMap.get(id) || {
          id,
          index: Number.MAX_SAFE_INTEGER,
          name: "Khác",
        },
    )
    .sort((a, b) => a.index - b.index);

  container.innerHTML = sortedCategories
    .map((category) => {
      const categoryItems = groupedItems.get(category.id) || [];
      return `
        <section class="menu-section mb-5">
          <h2 class="fw-bold mb-3 text-brown">${category.name}</h2>
          <div class="row g-4">
            ${categoryItems.map(renderItem).join("")}
          </div>
        </section>
      `;
    })
    .join("");
}

function renderItem(item) {
  const imgSrc = item.picture || "/public/logo.png";
  const status = String(item.status || "available")
    .trim()
    .toLowerCase();
  const description = String(item.description || "").trim();
  const unavailableClass = status === "unavailable" ? "dish-unavailable" : "";
  const unavailableLabel =
    status === "unavailable"
      ? '<span class="dish-status-label">Tạm ngưng</span>'
      : "";

  return `
  <div class="col-6 col-md-3">
    <div class="card text-center dish border-2 p-1 ${unavailableClass}" data-id="${item.id}">
      <div class="dish-image-wrapper">
        <img src="${imgSrc}" class="card-img-top rounded-3" alt="${item.name}"
          onerror="this.onerror=null; this.src='/public/logo.png';">
        ${unavailableLabel}
      </div>

      <div class="card-body p-2">
        <div class="dish-name fw-bold d-flex align-items-center justify-content-center">
          <p class="mb-0">${item.name}</p>
        </div>
        <p class="dish-price text-danger fw-bold mb-2">${Number(item.price).toLocaleString("vi-VN")}đ</p>
        ${
          description
            ? `<button type="button" class="dish-description-toggle btn btn-link p-0 text-primary text-decoration-underline fst-italic fw-bold" aria-expanded="false">Ghi chú ↓</button>
              <p class="dish-description d-none mb-0 fw-bold">Ghi chú: ${description}</p>`
            : '<p class="mb-0">Chưa có ghi chú</p>'
        }
      </div>
    </div>
  </div>
`;
}

document.addEventListener("DOMContentLoaded", () => {
  loadMenus().then(() => {
    document.getElementById("menu-list").addEventListener("click", (event) => {
      const button = event.target.closest(".dish-description-toggle");
      if (!button) return;

      const description = button.nextElementSibling;
      const isOpen = !description.classList.contains("d-none");
      description.classList.toggle("d-none", isOpen);
      button.setAttribute("aria-expanded", String(!isOpen));
      button.textContent = isOpen ? "Ghi chú ↓" : "Đóng";
    });
  });
});
