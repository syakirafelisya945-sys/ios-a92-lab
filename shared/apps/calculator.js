import { h, injectStyle } from "../ui.js";
import { CalcEngine } from "../logic/calc.js";

const CSS = `
.app-calc { background:#000; color:#fff; display:flex; flex-direction:column; height:100%; padding:calc(var(--status-h) + 10px) 14px 26px; }
.app-calc .calc-display { flex:1; display:flex; align-items:flex-end; justify-content:flex-end; padding:0 10px 14px; min-height:120px; }
.app-calc .calc-display span { font-weight:300; font-size:76px; line-height:1; letter-spacing:-2px; white-space:nowrap; }
.app-calc .calc-keys { display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; }
.app-calc button { border:none; border-radius:50%; aspect-ratio:1/1; font-family:inherit; font-size:32px; font-weight:400; color:#fff; background:#333336; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:filter .1s, transform .08s; }
.app-calc button:active { filter:brightness(1.45); transform:scale(.96); }
.app-calc button.fn { background:#a5a5a5; color:#000; }
.app-calc button.op { background:#ff9f0a; font-size:36px; }
.app-calc button.zero { grid-column:span 2; aspect-ratio:auto; border-radius:44px; text-align:left; padding-left:30px; }
.app-calc button[data-testid="calc-eq"] { background:#ff9f0a; }
`;

export default {
  id: "calculator",
  name: "Calculator",
  category: "Utilities",
  icon: "calculator",
  appearance: "dark",
  statusStyle: "light",
  mount(ctx) {
    injectStyle("app-calculator", CSS);
    const engine = new CalcEngine();
    const display = h(
      "span",
      { "data-testid": "calc-display" },
      engine.display,
    );
    const root = h(
      "div",
      { class: "app app-calc" },
      h("div", { class: "calc-display" }, display),
      h("div", { class: "calc-keys" }),
    );
    const keys = root.querySelector(".calc-keys");

    const refresh = () => {
      display.textContent = engine.display;
      const len = engine.display.length;
      display.style.fontSize = len > 9 ? "46px" : len > 7 ? "58px" : "76px";
    };

    const keysDef = [
      ["ac", "AC", "fn"],
      ["sign", "±", "fn"],
      ["pct", "%", "fn"],
      ["div", "÷", "op"],
      ["7", "7", ""],
      ["8", "8", ""],
      ["9", "9", ""],
      ["mul", "×", "op"],
      ["4", "4", ""],
      ["5", "5", ""],
      ["6", "6", ""],
      ["sub", "−", "op"],
      ["1", "1", ""],
      ["2", "2", ""],
      ["3", "3", ""],
      ["add", "+", "op"],
      ["0", "0", "zero"],
      ["dot", ".", ""],
      ["eq", "=", "op"],
    ];

    const press = (key) => {
      if (key === "ac") engine.clear();
      else if (key === "sign") engine.toggleSign();
      else if (key === "pct") engine.percent();
      else if (key === "div") engine.operator("÷");
      else if (key === "mul") engine.operator("×");
      else if (key === "sub") engine.operator("−");
      else if (key === "add") engine.operator("+");
      else if (key === "eq") engine.equals();
      else if (key === "dot") engine.dot();
      else if (/^[0-9]$/.test(key)) engine.digit(key);
      refresh();
    };

    for (const [key, label, cls] of keysDef) {
      keys.appendChild(
        h(
          "button",
          {
            class: cls,
            type: "button",
            "data-testid": `calc-${key}`,
            "aria-label": label,
            onclick: () => press(key),
          },
          label,
        ),
      );
    }

    const onKey = (e) => {
      const map = {
        "/": "div",
        "*": "mul",
        "-": "sub",
        "+": "add",
        Enter: "eq",
        "=": "eq",
        ".": "dot",
        ",": "dot",
        Escape: "ac",
        "%": "pct",
      };
      let key = map[e.key] ?? e.key;
      if (
        /^[0-9]$/.test(key) ||
        ["div", "mul", "sub", "add", "eq", "dot", "ac", "pct"].includes(key)
      ) {
        if (
          key === "ac" &&
          e.key !== "Escape" &&
          e.key !== "c" &&
          e.key !== "C"
        )
          return;
        press(key);
      }
    };
    document.addEventListener("keydown", onKey);
    ctx.onDispose(() => document.removeEventListener("keydown", onKey));
    refresh();
    return root;
  },
};
