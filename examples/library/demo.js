const $ = (selector) => document.querySelector(selector);
const paths = {
  book: "M5 3h14v18l-7-5-7 5z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  star: "M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z",
  chat: "M3 4h18v13H9l-6 4zM8 9h8M8 13h5",
  plus: "M12 4v16M4 12h16",
  search: "M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0",
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z",
};
for (const root of [document, $("template").content]) {
  for (const icon of root.querySelectorAll("[data-icon]")) {
    icon.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      paths[icon.dataset.icon] +
      '"/></svg>';
  }
}
const colors = {
  Design: "#9161e8",
  Development: "#2684db",
  Reading: "#269b80",
};
const items = [
  [
    "CSS Grid Layout",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout",
    "Development",
    true,
    "#",
  ],
  [
    "Accessible color palettes",
    "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
    "Design",
    false,
    "◒",
  ],
  ["A List Apart", "https://alistapart.com/", "Reading", false, "A"],
  [
    "Web Platform Tests",
    "https://web-platform-tests.org/",
    "Development",
    false,
    "/",
  ],
  [
    "Typography on the web",
    "https://web.dev/learn/design/typography",
    "Design",
    true,
    "T",
  ],
  [
    "The HTML Standard",
    "https://html.spec.whatwg.org/",
    "Development",
    false,
    "<>",
  ],
  ["Project Gutenberg", "https://www.gutenberg.org/", "Reading", true, "G"],
  [
    "Designing for accessibility",
    "https://www.w3.org/WAI/tips/designing/",
    "Design",
    false,
    "✳",
  ],
].map(([title, url, collection, star, mark]) => ({
  title,
  url,
  collection,
  star,
  mark,
}));
function element(tag, text, cls = "") {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
for (const name of Object.keys(colors)) {
  const button = element("button", name, "oas-btn");
  button.dataset.view = name;
  button.dataset.kind = "quiet";
  button.style.setProperty("--tone", colors[name]);
  button.prepend(element("span", "", "dot"));
  $("nav").append(button);
  $("dialog select").add(new Option(name));
}
let view = "All bookmarks";
const query = $("[type=search]"),
  sort = $("#library select"),
  list = $("ul");
function group(name) {
  if (name === "Starred") return items.filter((item) => item.star);
  return name in colors
    ? items.filter((item) => item.collection === name)
    : items;
}
function matches(rows, text) {
  return rows.filter((item) =>
    item.title.toLowerCase().includes(text.trim().toLowerCase()),
  );
}
function navigate(name) {
  view = name;
  query.value = "";
  $("#assistant").hidden = view !== "Assistant";
  $("#library").hidden = !$("#assistant").hidden;
  $("h1").textContent = view;
  render();
}
for (const button of document.querySelectorAll("[data-view]")) {
  button.onclick = () => {
    navigate(button.dataset.view);
    $("h1").focus();
  };
  if (button.dataset.view !== "Assistant") button.append(element("b", ""));
}
function render() {
  for (const button of document.querySelectorAll("[data-view]")) {
    const name = button.dataset.view;
    if (button.lastElementChild.tagName === "B")
      button.lastElementChild.textContent = group(name).length;
    if (name === view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  const rows = matches(group(view), query.value);
  if (sort.selectedIndex) rows.sort((a, b) => a.title.localeCompare(b.title));
  $("output").textContent =
    rows.length + (rows.length === 1 ? " bookmark" : " bookmarks");
  $("#empty").hidden = !!rows.length;
  $("#empty").textContent = query.value.trim()
    ? "No matching titles. Clear your search or try a different title."
    : "No starred bookmarks yet. Star a title in All bookmarks.";
  $(".oas-search button").hidden = !query.value;
  list.replaceChildren();
  rows.forEach((item, index) => {
    const row = $("template").content.firstElementChild.cloneNode(true);
    row.style.setProperty("--tone", colors[item.collection]);
    row.querySelector(".tile").textContent = item.mark;
    row
      .querySelector(".tag")
      .append(element("span", "", "dot"), item.collection);
    const link = row.querySelector("a");
    link.textContent = item.title;
    link.href = item.url;
    link.nextElementSibling.textContent = new URL(item.url).hostname;
    const star = row.querySelector("button");
    star.setAttribute("aria-label", "Star " + item.title);
    star.setAttribute("aria-pressed", item.star);
    star.onclick = () => {
      item.star = !item.star;
      render();
      const stars = list.querySelectorAll("button");
      (stars[index] || stars[index - 1] || query).focus();
    };
    list.append(row);
  });
}
let composing = false;
query.addEventListener("compositionstart", () => {
  composing = true;
});
query.addEventListener("compositionend", () => {
  composing = false;
  render();
});
query.oninput = (event) => {
  if (!composing && !event.isComposing) render();
};
$(".oas-search button").onclick = () => {
  query.value = "";
  query.focus();
  render();
};
sort.onchange = render;
navigate(view);
for (const [id, value, off] of [
  ["theme", "dark", "light"],
  ["density", "compact", "comfortable"],
]) {
  const toggle = $("#" + id);
  toggle.onclick = () => {
    const enabled = document.body.dataset[id] !== value;
    document.body.dataset[id] = enabled ? value : off;
    toggle.setAttribute("aria-pressed", enabled);
  };
}
const dialog = $("dialog"),
  form = $("dialog form"),
  fields = form.elements;
function clearErrors() {
  $("#error").textContent = "";
  for (const field of form.querySelectorAll("input")) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
}
function invalid(field, message) {
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", "error");
  $("#error").textContent = message;
  field.focus();
}
$("#add").onclick = () => {
  form.reset();
  clearErrors();
  if (view in colors) fields.collection.value = view;
  dialog.showModal();
};
$("dialog [type=button]").onclick = () => dialog.close();
form.onsubmit = (event) => {
  event.preventDefault();
  clearErrors();
  const title = fields.title.value;
  if (!title.trim()) return invalid(fields.title, "Enter a title.");
  let url;
  try {
    url = new URL(fields.url.value);
    if (
      !["https:", "http:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      throw Error();
  } catch {
    return invalid(fields.url, "Use an HTTP or HTTPS URL without credentials.");
  }
  items.unshift({
    title,
    url: url.href,
    star: false,
    mark: Array.from(title.trim())[0].toUpperCase(),
    collection: fields.collection.value,
  });
  sort.selectedIndex = 0;
  navigate("All bookmarks");
  dialog.close();
};
const promptBox = $("#prompt"),
  send = $(".oas-composer button");
promptBox.oninput = () => (send.disabled = !promptBox.value.trim());
$(".oas-composer").onsubmit = (event) => {
  event.preventDefault();
  if (send.disabled) return;
  const text = promptBox.value.trim();
  send.disabled = true;
  send.setAttribute("aria-busy", "true");
  send.textContent = "Searching…";
  promptBox.readOnly = true;
  const results = matches(items, text);
  const total = items.length;
  setTimeout(() => {
    const details = element("details", "", "oas-details");
    details.append(
      element("summary", "Title search · " + results.length + " of " + total),
      element("p", "Compared all titles, ignoring case and outer spaces."),
    );
    const answer = element("div", "", "oas-stack");
    answer.append(element("strong", text), details);
    if (!results.length) answer.append("No matches.");
    for (const item of results) {
      const link = element("a", item.title);
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      answer.append(link);
    }
    $("[role=log]").append(answer);
    promptBox.readOnly = false;
    promptBox.value = "";
    send.removeAttribute("aria-busy");
    send.textContent = "Find bookmarks";
    if (
      view === "Assistant" &&
      !dialog.open &&
      document.activeElement === document.body
    )
      promptBox.focus();
  }, 350);
};
