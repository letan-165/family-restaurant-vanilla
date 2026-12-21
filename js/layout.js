// --- HEADER ---
fetch("/html/layout/header.html")
  .then((res) => res.text())
  .then((data) => {
    document.getElementById("header").innerHTML = data;

    const currentPageSpan = document.getElementById("current-page");
    const links = document.querySelectorAll(".navbar-nav .nav-link");
    const currentPath = window.location.pathname;

    links.forEach((link) => {
      const linkPath = new URL(link.href).pathname;
      link.classList.toggle("active", linkPath === currentPath);
      if (linkPath === currentPath)
        currentPageSpan.textContent = link.dataset.title;
    });

  });

// --- FOOTER ---
fetch("/html/layout/footer.html")
  .then((res) => res.text())
  .then((data) => {
    document.getElementById("footer").innerHTML = data;
  });
