(() => {
  const key = "commonplace-read-v1"; // Preserve existing reading status.
  let read = [];
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(value)) read = value.filter((x) => typeof x === "string");
  } catch {}
  function syncRead() {
    document.querySelectorAll("[data-read]").forEach((el) => {
      el.hidden = !read.includes(el.dataset.read);
    });
    document.querySelectorAll("[data-toggle-read]").forEach((button) => {
      const done = read.includes(button.dataset.toggleRead);
      button.setAttribute("aria-pressed", String(done));
      button.querySelector("span").textContent = done ? "Read" : "Mark as read";
    });
  }
  syncRead();
  document.querySelectorAll("[data-toggle-read]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => {
      const id = button.dataset.toggleRead;
      read = read.includes(id) ? read.filter((x) => x !== id) : [...read, id];
      try {
        localStorage.setItem(key, JSON.stringify(read));
      } catch {}
      syncRead();
    });
  });
})();
