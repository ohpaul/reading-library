(() => {
  const key = "commonplace-read-v1";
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
  const collection = document.querySelector("#entries");
  if (!collection) return;
  const search = document.querySelector("input[type=search]");
  const cards = [...collection.querySelectorAll(".entry-card")];
  const filters = [...document.querySelectorAll("[data-topic]")];
  let topic = "all";
  const query = new URLSearchParams(location.search);
  search.value = query.get("q") || "";
  if (filters.some((button) => button.dataset.topic === query.get("topic")))
    topic = query.get("topic");
  document
    .querySelectorAll(".tools,.filters")
    .forEach((el) => (el.hidden = false));
  function update() {
    const text = search.value.trim().toLocaleLowerCase();
    const words = text.split(/\s+/).filter(Boolean);
    let visible = 0;
    cards.forEach((card) => {
      const match =
        words.every((word) =>
          card.dataset.search.toLocaleLowerCase().includes(word),
        ) &&
        (topic === "all" || JSON.parse(card.dataset.topics).includes(topic));
      card.hidden = !match;
      if (match) visible++;
    });
    filters.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.topic === topic)),
    );
    document.querySelector(".empty").hidden = visible !== 0;
    const count = `${visible} ${visible === 1 ? "piece" : "pieces"}`;
    document.querySelector("#result-count").textContent = count;
    document.querySelector("#search-status").textContent = `${count} found`;
    const params = new URLSearchParams();
    if (search.value) params.set("q", search.value);
    if (topic !== "all") params.set("topic", topic);
    history.replaceState(
      null,
      "",
      `${location.pathname}${params.size ? "?" + params : ""}${location.hash}`,
    );
  }
  search.addEventListener("input", update);
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      topic = button.dataset.topic;
      update();
    }),
  );
  document.querySelector("#reset").addEventListener("click", () => {
    search.value = "";
    topic = "all";
    update();
    search.focus();
  });
  const views = [...document.querySelectorAll(".view-switch button")];
  views.forEach((button, i) =>
    button.addEventListener("click", () => {
      collection.dataset.view = i === 0 ? "shelf" : "list";
      views.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
    }),
  );
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) &&
      !document.activeElement.isContentEditable
    ) {
      event.preventDefault();
      search.focus();
    }
    if (event.key === "Escape" && document.activeElement === search) {
      search.value = "";
      update();
    }
  });
  update();
})();
