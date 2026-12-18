// Helper DOM kecil (tanpa framework) untuk semua app & runtime.

import { iconSvg } from "./icons.js";

export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) {
      append(parent, child);
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k === "text") node.textContent = v;
      else if (k === "style") {
        if (typeof v === "string") node.style.cssText = v;
        else Object.assign(node.style, v);
      } else if (k === "dataset") {
        Object.assign(node.dataset, v);
      } else if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (k === "value") {
        node.value = v;
      } else if (k === "checked" || k === "disabled" || k === "selected") {
        if (v) node.setAttribute(k, "");
        else node.removeAttribute(k);
        if (k === "checked") node.checked = !!v;
        if (k === "disabled") node.disabled = !!v;
      } else {
        node.setAttribute(k, v === true ? "" : String(v));
      }
    }
  }
  append(node, children);
  return node;
}

export function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

/** Pastikan <styledata-app-style> hanya disisipkan sekali. */
export function injectStyle(id, css) {
  if (typeof document === "undefined") return;
  if (document.querySelector(`style[data-style="${id}"]`)) return;
  const style = document.createElement("style");
  style.setAttribute("data-style", id);
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
}

/** Elemen ikon aplikasi: SVG bawaan atau <img> data-URL dari Android. */
export function appIconNode(app, extraClass = "") {
  const wrap = document.createElement("div");
  wrap.className = `app-icon ${extraClass}`.trim();
  if (app.iconUrl) {
    const img = document.createElement("img");
    img.src = app.iconUrl;
    img.alt = "";
    img.draggable = false;
    img.className = "app-icon-img";
    wrap.appendChild(img);
  } else {
    wrap.innerHTML = iconSvg(app.iconId || app.id, app.name, app.id);
  }
  return wrap;
}

export function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

/** Ikon chevron kanan untuk baris daftar. */
export function chevron() {
  return h("span", { class: "chevron", "aria-hidden": "true" }, "›");
}

/** Baris daftar iOS generik. */
export function listRow({
  icon,
  title,
  sub,
  right,
  onClick,
  className = "",
  testid,
}) {
  const row = h(
    "div",
    {
      class: `list-row ${onClick ? "tappable" : ""} ${className}`.trim(),
      onclick: onClick,
      "data-testid": testid,
      role: onClick ? "button" : undefined,
    },
    icon ? h("span", { class: "list-row-icon" }, icon) : null,
    h(
      "span",
      { class: "list-row-main" },
      h("span", { class: "row-title" }, title),
      sub ? h("span", { class: "row-sub" }, sub) : null,
    ),
    right !== undefined && right !== null
      ? h("span", { class: "list-row-right" }, right)
      : null,
    onClick && right === undefined ? chevron() : null,
  );
  return row;
}

/** Switch iOS: <button role="switch" aria-checked="true|false"> */
export function switchButton(checked, onChange, attrs = {}) {
  const btn = h(
    "button",
    {
      class: "ios-switch" + (checked ? " on" : ""),
      role: "switch",
      "aria-checked": checked ? "true" : "false",
      type: "button",
      ...attrs,
      onclick: (e) => {
        e.stopPropagation();
        const next = !btn.classList.contains("on");
        setSwitch(btn, next);
        if (onChange) onChange(next);
      },
    },
    h("span", { class: "ios-switch-knob" }),
  );
  return btn;
}

export function setSwitch(btn, on) {
  btn.classList.toggle("on", !!on);
  btn.setAttribute("aria-checked", on ? "true" : "false");
}
