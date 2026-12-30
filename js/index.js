import { getCatalog } from "./api.js";

window.addEventListener("DOMContentLoaded", loadList);

export async function loadList() {
  const container = document.getElementById("menu-list");
  const spinner = createSpinner();
  container.appendChild(spinner);


  try {
    const { categories, items } = await getCatalog();
    const firstCategory = [...categories].sort((a, b) => a.index - b.index)[0];
    const firstItems = items
      .filter((item) => item.category === firstCategory?.id)
      .slice(0, 4);
    renderMenu(firstItems, "menu-list");
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu menu:", error);
    container.innerHTML = `<p class="text-center text-danger">Không thể tải dữ liệu.</p>`;
  } finally {
    spinner.remove();
  }
}

function renderMenu(items, containerId) {
  const container = document.getElementById(containerId);
  items = (items || []).filter(
    (item) => String(item.status || "available").trim().toLowerCase() !== "hidden",
  );

  if (!items || items.length === 0) {
    container.innerHTML = `<p class="text-center text-muted">Không có món nào để hiển thị.</p>`;
    return;
  }

  container.innerHTML = items
    .map((item) => {
      const imgSrc = item.picture || "/public/logo.png";
      const status = String(item.status || "available").trim().toLowerCase();
      const unavailableClass = status === "unavailable" ? "dish-unavailable" : "";
      const unavailableLabel = status === "unavailable"
        ? '<span class="dish-status-label">Tạm ngưng</span>'
        : "";

      return `
        <div class="col-6 col-md-3">
          <div class="card shadow-sm border-0 ${unavailableClass}">
            <div class="dish-image-wrapper">
              <img src="${imgSrc}" class="card-img-top" alt="${item.name}">
              ${unavailableLabel}
            </div>
            <div class="card-body">
              <h6 class="card-title">${item.name}</h6>
              <p class="card-text fw-bold">${Number(item.price).toLocaleString("vi-VN")}₫</p>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function createSpinner() {
  const div = document.createElement("div");
  div.classList.add(
    "d-flex",
    "justify-content-center",
    "align-items-center",
    "my-3"
  );
  div.innerHTML = `
    <div class="spinner-border text-brown" role="status">
      <span class="visually-hidden">Đang tải...</span>
    </div>
  `;
  return div;
}
