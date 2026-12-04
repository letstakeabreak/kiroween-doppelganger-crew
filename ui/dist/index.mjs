import { jsxs as r, Fragment as u, jsx as e } from "react/jsx-runtime";
import { useAppApi as A, useChatLauncher as j } from "@kirocrew/app-sdk";
import { PageHeader as E, Card as c, CardTitle as f, Input as $, Btn as g, StatCard as l, EmptyState as D, Badge as b } from "@kirocrew/app-sdk/ui";
import { useState as o } from "react";
const I = "/apps/doppelganger-crew/api", y = { verified: "ok", drifted: "warn", ghost: "err" }, x = { verified: "Matches source", drifted: "Wrong line", ghost: "Not in repo" };
function F() {
  const N = A(), C = j(), [n, k] = o(""), [s, w] = o(""), [d, h] = o(!1), [a, m] = o(null);
  async function v() {
    h(!0);
    try {
      m(await N.post(`${I}/check`, { path: n.trim(), answer: s }));
    } catch (t) {
      m({ error: t instanceof Error ? t.message : String(t) });
    } finally {
      h(!1);
    }
  }
  const i = a == null ? void 0 : a.result;
  return /* @__PURE__ */ r(u, { children: [
    /* @__PURE__ */ e(E, { title: "Doppelganger Crew", subtitle: "Check what an agent says about your repository against the source" }),
    /* @__PURE__ */ r("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-4", children: [
      /* @__PURE__ */ r(c, { children: [
        /* @__PURE__ */ e(f, { children: "Agent answer to check" }),
        /* @__PURE__ */ e("label", { className: "text-sm text-muted block mb-1", htmlFor: "dc-path", children: "Repository path (absolute, local checkout)" }),
        /* @__PURE__ */ e($, { id: "dc-path", className: "w-full font-mono", value: n, onChange: (t) => k(t.target.value), placeholder: "/path/to/repo" }),
        /* @__PURE__ */ e("label", { className: "text-sm text-muted block mt-3 mb-1", htmlFor: "dc-answer", children: "Answer text (symbols in `backticks`, citations as file.js:LINE)" }),
        /* @__PURE__ */ e("textarea", { id: "dc-answer", className: "w-full min-h-[140px] rounded-md border p-2 text-sm font-mono bg-transparent", value: s, onChange: (t) => w(t.target.value) }),
        /* @__PURE__ */ r("div", { className: "flex gap-2 mt-3", children: [
          /* @__PURE__ */ e(g, { onClick: v, disabled: d || !n.trim() || !s.trim(), children: d ? "Checking…" : "Check claims" }),
          /* @__PURE__ */ e(g, { variant: "ghost", onClick: () => C.openChat({ agent: "doppelganger", message: s.trim() ? `Repository: ${n.trim()}
Check this answer against the source. For each function it names, give the real file:line, and list any that do not exist.

${s.trim()}` : `Repository: ${n.trim()}
Question: `, autoSend: !!(n.trim() && s.trim()) }), children: "Ask the Doppelganger agent" })
        ] })
      ] }),
      !i && !(a != null && a.error) && /* @__PURE__ */ e("p", { className: "text-sm text-muted", children: "Paste an answer about your repository and select Check claims. Each `symbol` and file.js:LINE is marked Matches source, Wrong line or Not in repo." }),
      (a == null ? void 0 : a.error) && /* @__PURE__ */ e(c, { children: /* @__PURE__ */ r("p", { role: "alert", className: "text-sm", children: [
        "Check failed: ",
        a.error
      ] }) }),
      i && /* @__PURE__ */ r(u, { children: [
        /* @__PURE__ */ r("div", { className: "grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(150px,1fr))]", children: [
          /* @__PURE__ */ e(l, { label: "Claims", value: i.claims }),
          /* @__PURE__ */ e(l, { label: "Verified", value: i.verified, accent: !0 }),
          /* @__PURE__ */ e(l, { label: "Ghosts", value: i.ghosts }),
          /* @__PURE__ */ e(l, { label: "Drifted lines", value: i.drifted })
        ] }),
        (a == null ? void 0 : a.repo) && /* @__PURE__ */ r("p", { className: "text-xs text-muted", children: [
          "Read ",
          a.repo.fileCount,
          " files, ",
          a.repo.definitionCount,
          " definitions",
          a.repo.truncated ? " (truncated at 2,000 files)" : "",
          "."
        ] }),
        /* @__PURE__ */ r(c, { children: [
          /* @__PURE__ */ e(f, { children: "Claims" }),
          i.claims === 0 ? /* @__PURE__ */ e(D, { title: "No checkable claims", description: "Put symbols in backticks or cite file.js:LINE." }) : /* @__PURE__ */ r("table", { className: "w-full text-sm", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { className: "text-left text-muted", children: [
              /* @__PURE__ */ e("th", { className: "py-1", children: "Claim" }),
              /* @__PURE__ */ e("th", { children: "Result" }),
              /* @__PURE__ */ e("th", { children: "Where it is defined" })
            ] }) }),
            /* @__PURE__ */ r("tbody", { children: [
              i.symbols.map((t) => /* @__PURE__ */ r("tr", { className: "border-t", children: [
                /* @__PURE__ */ e("td", { className: "py-1 font-mono", children: t.symbol }),
                /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(b, { variant: y[t.status], children: x[t.status] }) }),
                /* @__PURE__ */ e("td", { className: "font-mono", children: t.definedAt.map((p) => `${p.file}:${p.line}`).join(", ") || "not defined anywhere" })
              ] }, "s" + t.symbol)),
              i.citations.map((t) => /* @__PURE__ */ r("tr", { className: "border-t", children: [
                /* @__PURE__ */ e("td", { className: "py-1 font-mono", children: t.citation }),
                /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(b, { variant: y[t.status], children: x[t.status] }) }),
                /* @__PURE__ */ e("td", { className: "font-mono", children: t.nearby.join(", ") || "no definition within 3 lines" })
              ] }, "c" + t.citation))
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}
export {
  F as default
};
