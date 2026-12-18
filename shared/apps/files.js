import { h, injectStyle, clearNode } from "../ui.js";

const CSS = `
.app-files { display:flex; flex-direction:column; height:100%; background:var(--bg); color:var(--fg); overflow:hidden; position:relative; }
.app-files .fl-head { flex:0 0 auto; padding:calc(var(--status-h) + 8px) 16px 8px; background:rgba(249,249,251,.94); backdrop-filter:blur(18px); -webkit-backdrop-filter:blur(18px); border-bottom:.5px solid var(--sep); position:relative; z-index:5; }
.app-files .fl-nav { display:flex; align-items:center; gap:6px; min-height:36px; }
.app-files .fl-back { width:54px; flex:0 0 54px; height:32px; display:flex; align-items:center; border:none; background:none; color:var(--accent); font:inherit; font-size:26px; line-height:1; padding:0 0 3px; cursor:pointer; }
.app-files .fl-back:disabled { opacity:.25; cursor:default; }
.app-files .fl-title { flex:1; min-width:0; text-align:center; font-size:17px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-files .fl-right { width:54px; flex:0 0 54px; display:flex; justify-content:flex-end; align-items:center; }
.app-files .fl-plus { width:32px; height:32px; border-radius:50%; border:none; background:rgba(10,132,255,.12); color:var(--accent); font:inherit; font-size:23px; line-height:1; display:grid; place-items:center; cursor:pointer; }
.app-files .fl-plus:active { background:rgba(10,132,255,.22); }
.app-files .fl-save { border:none; background:none; color:var(--accent); font:inherit; font-size:15px; font-weight:600; padding:4px 0; cursor:pointer; }
.app-files .fl-path { display:flex; align-items:center; gap:5px; padding:2px 0 5px 2px; overflow-x:auto; white-space:nowrap; scrollbar-width:none; }
.app-files .fl-path::-webkit-scrollbar { display:none; }
.app-files .fl-crumb { border:none; background:none; padding:0; color:var(--sub); font:inherit; font-size:11.5px; cursor:pointer; }
.app-files .fl-crumb.on { color:var(--fg); font-weight:600; cursor:default; }
.app-files .fl-sep { color:var(--sub); font-size:11px; }
.app-files .fl-body { flex:1; overflow-y:auto; padding:16px 16px 36px; }
.app-files .fl-body.editor { display:flex; flex-direction:column; overflow:hidden; }
.app-files .fl-section-label { font-size:12px; font-weight:600; letter-spacing:.02em; color:var(--sub); margin:0 4px 7px; }
.app-files .fl-group { background:var(--card); border-radius:15px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,.05); }
.app-files .fl-row { width:100%; display:flex; align-items:center; gap:12px; padding:11px 13px; border:none; border-bottom:.5px solid var(--sep); background:none; color:var(--fg); font:inherit; text-align:left; cursor:pointer; }
.app-files .fl-row:last-child { border-bottom:none; }
.app-files .fl-row:active { background:var(--card-2); }
.app-files .fl-icon { width:36px; height:36px; flex:0 0 36px; border-radius:9px; display:grid; place-items:center; overflow:hidden; }
.app-files .fl-icon svg { width:22px; height:22px; }
.app-files .fl-icon.folder { background:linear-gradient(160deg,#6fc3ff,#0a7cff); color:#fff; }
.app-files .fl-icon.txt { background:linear-gradient(160deg,#ffffff,#e5e5ea); color:#3a3a3c; box-shadow:inset 0 0 0 .5px rgba(60,60,67,.16); }
.app-files .fl-icon.img { background:linear-gradient(160deg,#ffd60a,#ff9500); color:#6b3d00; font-size:8.5px; font-weight:800; letter-spacing:.02em; }
.app-files .fl-main { flex:1; min-width:0; }
.app-files .fl-name { display:block; font-size:15px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-files .fl-sub { display:block; font-size:11.5px; color:var(--sub); margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.app-files .fl-chev { flex:0 0 auto; color:#c7c7cc; font-size:20px; line-height:1; }
.app-files .fl-empty { text-align:center; padding:52px 24px; color:var(--sub); }
.app-files .fl-empty svg { width:48px; height:48px; opacity:.35; margin-bottom:10px; }
.app-files .fl-empty-title { font-size:15px; font-weight:600; color:var(--fg); }
.app-files .fl-empty-sub { font-size:12.5px; margin-top:4px; line-height:1.4; }
.app-files .fl-note { margin-top:14px; padding:0 6px; font-size:11.5px; line-height:1.45; color:var(--sub); text-align:center; }
.app-files .fl-editorwrap { flex:1; min-height:0; display:flex; flex-direction:column; }
.app-files .fl-editor { flex:1; min-height:180px; width:100%; box-sizing:border-box; resize:none; border:none; outline:none; border-radius:14px; background:var(--card); color:var(--fg); padding:15px; font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:13.5px; line-height:1.55; box-shadow:inset 0 0 0 .5px var(--sep); }
.app-files .fl-delete { margin-top:12px; flex:0 0 auto; height:42px; border:none; border-radius:12px; background:rgba(255,59,48,.1); color:#ff3b30; font:inherit; font-size:14.5px; font-weight:600; cursor:pointer; }
.app-files .fl-delete:active { background:rgba(255,59,48,.18); }
.app-files .fl-preview { display:flex; flex-direction:column; align-items:center; text-align:center; padding:8px 10px 20px; }
.app-files .fl-photo { width:100%; max-width:280px; aspect-ratio:4/3; border-radius:18px; overflow:hidden; box-shadow:0 10px 28px rgba(0,0,0,.16); margin-bottom:16px; background:linear-gradient(180deg,#7ec8ff 0%,#ffd9a0 70%,#ffb56b 100%); }
.app-files .fl-photo svg { width:100%; height:100%; display:block; }
.app-files .fl-preview-name { font-size:20px; font-weight:700; letter-spacing:-.3px; word-break:break-word; }
.app-files .fl-preview-sub { font-size:12.5px; color:var(--sub); margin-top:4px; }
.app-files .fl-preview-desc { max-width:280px; font-size:12.5px; line-height:1.5; color:var(--sub); margin:14px 0 0; }
.app-files .fl-preview .fl-delete { width:100%; max-width:280px; margin-top:20px; }
.app-files .fl-scrim { position:absolute; inset:0; z-index:60; display:flex; align-items:center; justify-content:center; padding:26px; background:rgba(0,0,0,.34); backdrop-filter:blur(3px); -webkit-backdrop-filter:blur(3px); }
.app-files .fl-dialog { width:100%; max-width:310px; background:var(--card); border-radius:18px; padding:20px; box-shadow:0 26px 70px rgba(0,0,0,.34); }
.app-files .fl-dialog h2 { margin:0 0 4px; font-size:18px; letter-spacing:-.2px; }
.app-files .fl-dialog p { margin:0 0 13px; font-size:12.5px; line-height:1.4; color:var(--sub); }
.app-files .fl-input { width:100%; box-sizing:border-box; height:38px; border-radius:9px; border:.5px solid var(--sep); background:var(--card-2); color:var(--fg); padding:0 10px; font:inherit; font-size:14px; outline:none; }
.app-files .fl-dialog-actions { display:flex; gap:8px; margin-top:15px; }
.app-files .fl-cancel, .app-files .fl-create { flex:1; height:38px; border:none; border-radius:10px; font:inherit; font-size:14px; font-weight:600; cursor:pointer; }
.app-files .fl-cancel { background:var(--card-2); color:var(--fg); }
.app-files .fl-create { background:var(--accent); color:#fff; }
`;

const FOLDER_ICON =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4.2l2 2h6.8A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/></svg>';

const DOC_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 12h5M9.5 15h5"/></svg>';

const EMPTY_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h4l2 2h7A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M3 10h18"/></svg>';

const PHOTO_ART = `
<svg viewBox="0 0 280 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="flSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7cc7ff"/>
      <stop offset=".62" stop-color="#ffdca8"/>
      <stop offset="1" stop-color="#ffb36b"/>
    </linearGradient>
    <linearGradient id="flHill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7e9f6b"/>
      <stop offset="1" stop-color="#3f6b4a"/>
    </linearGradient>
  </defs>
  <rect width="280" height="210" fill="url(#flSky)"/>
  <circle cx="206" cy="62" r="26" fill="#fff3c4" opacity=".9"/>
  <path d="M0 152 L54 108 L104 148 L150 96 L214 150 L280 112 V210 H0 Z" fill="url(#flHill)"/>
  <path d="M0 178 C 48 160 86 188 132 172 C 178 156 218 184 280 166 V210 H0 Z" fill="#2f5540" opacity=".85"/>
  <rect y="188" width="280" height="22" fill="#28483a"/>
</svg>`;

function buildSeed() {
  const now = Date.now();
  const day = 86400000;
  return {
    Documents: { type: "folder", modified: now - day * 2 },
    Downloads: { type: "folder", modified: now - day * 5 },
    Notes: { type: "folder", modified: now - day * 1 },
    "Documents/laporan.txt": {
      type: "file",
      kind: "text",
      content:
        "Laporan Mingguan\n\nPenjualan naik 12% dibanding pekan lalu.\nTiga produk terlaris: kopi susu, roti gandum, dan teh botol.\n\nTindak lanjut:\n- Tambah stok kopi susu\n- Evaluasi jam buka akhir pekan\n- Kirim ringkasan ke tim pada Jumat sore\n",
      size: 0,
      modified: now - day * 2 + 3600000,
    },
    "Documents/rencana.md": {
      type: "file",
      kind: "text",
      content:
        "# Rencana Kuartal\n\n## Fokus\n- Rapikan alur kerja tim\n- Kurangi rapat yang tidak perlu\n- Selesaikan satu proyek besar per bulan\n\n## Catatan\nIde yang belum matang disimpan di Notes dulu, jangan langsung jadi proyek.\n",
      size: 0,
      modified: now - day * 3,
    },
    "Downloads/foto.jpg": {
      type: "file",
      kind: "image",
      size: 248320,
      modified: now - day * 5 + 7200000,
    },
    "Notes/ide.txt": {
      type: "file",
      kind: "text",
      content:
        "Ide aplikasi:\n1. Pengingat minum air dengan animasi lembut\n2. Peta tempat makan dekat kantor\n3. Jurnal satu kalimat per hari\n\nYang paling cepat dibuat: nomor 3.\n",
      size: 0,
      modified: now - 5400000,
    },
  };
}

function byteSize(text) {
  try {
    return new TextEncoder().encode(text).length;
  } catch {
    return text.length;
  }
}

function isTextName(path) {
  return /\.(txt|md|markdown|json|js|css|html|log|csv)$/i.test(path);
}

function baseName(path) {
  const parts = path.split("/");
  return parts[parts.length - 1];
}

function folderOf(path) {
  const parts = path.split("/");
  parts.pop();
  return parts.join("/");
}

function formatSize(bytes) {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const time = `${String(d.getHours()).padStart(2, "0")}.${String(
    d.getMinutes(),
  ).padStart(2, "0")}`;
  if (d.toDateString() === now.toDateString()) return `Hari ini, ${time}`;
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

function slug(path) {
  return path
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default {
  id: "files",
  name: "Files",
  category: "Utilities",
  icon: "files",
  appearance: "light",
  statusStyle: "dark",
  mount(ctx) {
    injectStyle("app-files", CSS);

    let tree = ctx.storage.get("fs", null);
    if (!tree || typeof tree !== "object" || Array.isArray(tree)) {
      tree = buildSeed();
      for (const entry of Object.values(tree)) {
        if (entry.type === "file" && entry.kind === "text")
          entry.size = byteSize(entry.content || "");
      }
      ctx.storage.set("fs", tree);
    }
    for (const [key, entry] of Object.entries(tree)) {
      if (entry.type === "file" && !entry.kind)
        entry.kind = isTextName(key) ? "text" : "image";
    }

    let currentPath = "";
    let view = { name: "browser" };
    let dialog = null;

    const titleEl = h("div", { class: "fl-title" }, "Files");
    const pathRow = h("div", { class: "fl-path" });
    const rightSlot = h("div", { class: "fl-right" });
    const body = h("div", { class: "fl-body" });
    const backBtn = h(
      "button",
      {
        class: "fl-back",
        type: "button",
        "aria-label": "Back",
        "data-testid": "files-back",
        onclick: () => {
          if (view.name !== "browser") {
            view = { name: "browser" };
            render();
          } else if (currentPath) {
            currentPath = folderOf(currentPath);
            render();
          }
        },
      },
      "‹",
    );

    function persist() {
      ctx.storage.set("fs", tree);
    }

    function listDir(path) {
      const prefix = path ? `${path}/` : "";
      const folders = [];
      const files = [];
      for (const [key, entry] of Object.entries(tree)) {
        if (!key.startsWith(prefix)) continue;
        const rest = key.slice(prefix.length);
        if (!rest || rest.includes("/")) continue;
        if (entry.type === "folder") {
          folders.push({ path: key, name: rest, entry });
        } else if (entry.type === "file") {
          files.push({ path: key, name: rest, entry });
        }
      }
      folders.sort((a, b) => a.name.localeCompare(b.name, "id"));
      files.sort((a, b) => a.name.localeCompare(b.name, "id"));
      return { folders, files };
    }

    function countIn(path) {
      const { folders, files } = listDir(path);
      return folders.length + files.length;
    }

    function renderPath(displayPath) {
      clearNode(pathRow);
      const segments = displayPath ? displayPath.split("/") : [];
      const rootCrumb = h(
        "button",
        {
          class: "fl-crumb" + (segments.length ? "" : " on"),
          type: "button",
          "data-testid": "files-crumb-root",
          onclick: () => {
            if (!segments.length) return;
            currentPath = "";
            view = { name: "browser" };
            render();
          },
        },
        "Files",
      );
      if (!segments.length) rootCrumb.disabled = true;
      pathRow.appendChild(rootCrumb);
      let acc = "";
      segments.forEach((segment, index) => {
        acc = acc ? `${acc}/${segment}` : segment;
        const target = acc;
        const isLast = index === segments.length - 1;
        pathRow.appendChild(h("span", { class: "fl-sep" }, "›"));
        pathRow.appendChild(
          h(
            "button",
            {
              class: "fl-crumb" + (isLast ? " on" : ""),
              type: "button",
              "data-testid": `files-crumb-${index}`,
              onclick: () => {
                if (isLast) return;
                currentPath = target;
                view = { name: "browser" };
                render();
              },
            },
            segment,
          ),
        );
      });
    }

    function iconFor(entry, name) {
      if (entry.type === "folder")
        return h("span", { class: "fl-icon folder", html: FOLDER_ICON });
      if (entry.kind === "image")
        return h("span", { class: "fl-icon img" }, "JPG");
      return h("span", { class: "fl-icon txt", html: DOC_ICON });
    }

    function openEntry(path) {
      const entry = tree[path];
      if (!entry) return;
      if (entry.type === "folder") {
        currentPath = path;
        view = { name: "browser" };
        render();
        return;
      }
      currentPath = folderOf(path);
      if (entry.kind === "text" || isTextName(path)) {
        view = { name: "editor", path };
      } else {
        view = { name: "info", path };
      }
      render();
    }

    function rowFor(item) {
      const isFolder = item.entry.type === "folder";
      const sub = isFolder
        ? `${countIn(item.path)} item`
        : `${formatSize(item.entry.size)} · ${formatDate(item.entry.modified)}`;
      return h(
        "button",
        {
          class: "fl-row",
          type: "button",
          "data-testid": `files-item-${slug(item.path)}`,
          onclick: () => openEntry(item.path),
        },
        iconFor(item.entry, item.name),
        h(
          "span",
          { class: "fl-main" },
          h("span", { class: "fl-name" }, item.name),
          h("span", { class: "fl-sub" }, sub),
        ),
        isFolder ? h("span", { class: "fl-chev" }, "›") : null,
      );
    }

    function renderBrowser() {
      const { folders, files } = listDir(currentPath);
      const items = [...folders, ...files];
      body.classList.remove("editor");

      const label = currentPath ? baseName(currentPath) : "On My iPhone";
      if (!items.length) {
        body.appendChild(
          h(
            "div",
            { class: "fl-empty" },
            h("div", { html: EMPTY_ICON }),
            h("div", { class: "fl-empty-title" }, "This Folder Is Empty"),
            h(
              "div",
              { class: "fl-empty-sub" },
              "Ketuk + untuk membuat file teks baru di folder ini.",
            ),
          ),
        );
        return;
      }

      const group = h("div", { class: "fl-group" }, items.map(rowFor));
      body.appendChild(h("div", { class: "fl-section-label" }, label));
      body.appendChild(group);
      body.appendChild(
        h(
          "div",
          { class: "fl-note" },
          "File disimpan lokal di aplikasi ini. Tidak ada akses ke penyimpanan sistem.",
        ),
      );
    }

    function saveFile(path) {
      const entry = tree[path];
      if (!entry || entry.kind !== "text") return;
      const content = editor.value;
      entry.content = content;
      entry.size = byteSize(content);
      entry.modified = Date.now();
      persist();
      ctx.device.toast("File disimpan");
    }

    function deleteFile(path) {
      const entry = tree[path];
      if (!entry) return;
      delete tree[path];
      persist();
      currentPath = folderOf(path);
      view = { name: "browser" };
      render();
      ctx.device.toast("File dihapus");
    }

    let editor = null;

    function renderEditor() {
      const entry = tree[view.path];
      if (!entry) {
        view = { name: "browser" };
        render();
        return;
      }
      body.classList.add("editor");
      editor = h("textarea", {
        class: "fl-editor",
        "data-testid": "files-editor",
        spellcheck: "false",
        value: entry.content || "",
        "aria-label": `Edit ${baseName(view.path)}`,
      });
      body.appendChild(
        h(
          "div",
          { class: "fl-editorwrap" },
          editor,
          h(
            "button",
            {
              class: "fl-delete",
              type: "button",
              "data-testid": "files-delete",
              onclick: () => deleteFile(view.path),
            },
            "Delete File",
          ),
        ),
      );
    }

    function renderInfo() {
      const entry = tree[view.path];
      if (!entry) {
        view = { name: "browser" };
        render();
        return;
      }
      body.classList.remove("editor");
      body.appendChild(
        h(
          "div",
          { class: "fl-preview" },
          h("div", { class: "fl-photo", html: PHOTO_ART }),
          h("div", { class: "fl-preview-name" }, baseName(view.path)),
          h(
            "div",
            { class: "fl-preview-sub" },
            `JPEG image · ${formatSize(entry.size)}`,
          ),
          h(
            "p",
            { class: "fl-preview-desc" },
            "File gambar virtual. Di perangkat asli, foto seperti ini bisa dibuka di aplikasi Photos.",
          ),
          h(
            "button",
            {
              class: "fl-delete",
              type: "button",
              "data-testid": "files-delete",
              onclick: () => deleteFile(view.path),
            },
            "Delete File",
          ),
        ),
      );
    }

    function closeDialog() {
      if (!dialog) return;
      dialog.remove();
      dialog = null;
    }

    function openNewDialog() {
      if (dialog) return;
      const input = h("input", {
        class: "fl-input",
        type: "text",
        placeholder: "Nama file",
        "data-testid": "files-name",
        autocomplete: "off",
        maxlength: "60",
      });

      const submit = () => {
        let name = input.value
          .trim()
          .replace(/[\\/:*?"<>|]/g, "")
          .trim();
        if (!name) {
          ctx.device.toast("Nama file tidak boleh kosong");
          input.focus();
          return;
        }
        if (!/\.txt$/i.test(name))
          name = `${name.replace(/\.[^./]+$/, "")}.txt`;
        if (!name || name === ".txt") {
          ctx.device.toast("Nama file tidak valid");
          return;
        }
        const path = currentPath ? `${currentPath}/${name}` : name;
        if (tree[path]) {
          ctx.device.toast("Nama file sudah dipakai");
          input.focus();
          return;
        }
        tree[path] = {
          type: "file",
          kind: "text",
          content: "",
          size: 0,
          modified: Date.now(),
        };
        persist();
        closeDialog();
        render();
        ctx.device.toast("File dibuat");
      };

      const scrim = h(
        "div",
        {
          class: "fl-scrim",
          onclick: (e) => {
            if (e.target === scrim) closeDialog();
          },
          onkeydown: (e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              closeDialog();
            } else if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          },
        },
        h(
          "div",
          { class: "fl-dialog" },
          h("h2", {}, "New Text File"),
          h(
            "p",
            {},
            `Dibuat di ${currentPath || "Files"} dengan ekstensi .txt.`,
          ),
          input,
          h(
            "div",
            { class: "fl-dialog-actions" },
            h(
              "button",
              {
                class: "fl-cancel",
                type: "button",
                "data-testid": "files-cancel",
                onclick: closeDialog,
              },
              "Cancel",
            ),
            h(
              "button",
              {
                class: "fl-create",
                type: "button",
                "data-testid": "files-create",
                onclick: submit,
              },
              "Create",
            ),
          ),
        ),
      );

      dialog = scrim;
      root.appendChild(scrim);
      input.focus();
    }

    function render() {
      clearNode(body);
      const isBrowser = view.name === "browser";
      const filePath = isBrowser ? "" : view.path;

      backBtn.disabled = isBrowser && !currentPath;
      titleEl.textContent = isBrowser
        ? currentPath
          ? baseName(currentPath)
          : "Files"
        : baseName(view.path);
      renderPath(isBrowser ? currentPath : folderOf(filePath));

      clearNode(rightSlot);
      if (isBrowser) {
        rightSlot.appendChild(
          h(
            "button",
            {
              class: "fl-plus",
              type: "button",
              "aria-label": "New text file",
              "data-testid": "files-new",
              onclick: openNewDialog,
            },
            "+",
          ),
        );
      } else if (view.name === "editor") {
        rightSlot.appendChild(
          h(
            "button",
            {
              class: "fl-save",
              type: "button",
              "data-testid": "files-save",
              onclick: () => saveFile(view.path),
            },
            "Save",
          ),
        );
      }

      if (isBrowser) renderBrowser();
      else if (view.name === "editor") renderEditor();
      else renderInfo();
    }

    const root = h(
      "div",
      { class: "app app-files" },
      h(
        "div",
        { class: "fl-head" },
        h("div", { class: "fl-nav" }, backBtn, titleEl, rightSlot),
        pathRow,
      ),
      body,
    );

    render();
    return root;
  },
};
