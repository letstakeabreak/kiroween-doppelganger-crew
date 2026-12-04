import { jsxs as r, Fragment as u, jsx as e } from "react/jsx-runtime";
import { useAppApi as A, useChatLauncher as j } from "@kirocrew/app-sdk";
import { PageHeader as E, Card as c, CardTitle as f, Input as D, Btn as g, StatCard as i, EmptyState as I, Badge as b } from "@kirocrew/app-sdk/ui";
import { useState as l } from "react";
const P = "/apps/doppelganger-crew/api", y = { verified: "ok", drifted: "warn", ghost: "err" }, x = { verified: "Matches source", drifted: "Wrong line", ghost: "Not in repo" };
function B() {
  const N = A(), C = j(), [n, k] = l(""), [o, w] = l(""), [d, h] = l(!1), [a, m] = l(null);
  async function v() {
    h(!0);
    try {
      m(await N.post(`${P}/check`, { path: n.trim(), answer: o }));
    } catch (t) {
      m({ error: t instanceof Error ? t.message : String(t) });
    } finally {
      h(!1);
    }
  }
  const s = a == null ? void 0 : a.result;
  return /* @__PURE__ */ r(u, { children: [
    /* @__PURE__ */ e(E, { title: "Doppelganger Crew", subtitle: "Check what an agent says about your repository against the source" }),
    /* @__PURE__ */ r("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-4", children: [
      /* @__PURE__ */ r(c, { children: [
        /* @__PURE__ */ e(f, { children: "Agent answer to check" }),
        /* @__PURE__ */ e("label", { className: "text-sm text-muted block mb-1", htmlFor: "dc-path", children: "Repository path (absolute, local checkout)" }),
        /* @__PURE__ */ e(D, { id: "dc-path", className: "w-full font-mono", value: n, onChange: (t) => k(t.target.value), placeholder: "/path/to/repo" }),
        /* @__PURE__ */ e("label", { className: "text-sm text-muted block mt-3 mb-1", htmlFor: "dc-answer", children: "Answer text (symbols in `backticks`, citations as file.js:LINE)" }),
        /* @__PURE__ */ e("textarea", { id: "dc-answer", className: "w-full min-h-[140px] rounded-md border p-2 text-sm font-mono bg-transparent", value: o, onChange: (t) => w(t.target.value) }),
        /* @__PURE__ */ r("div", { className: "flex gap-2 mt-3", children: [
          /* @__PURE__ */ e(g, { onClick: v, disabled: d || !n.trim() || !o.trim(), children: d ? "Checking…" : "Check claims" }),
          /* @__PURE__ */ e(g, { variant: "ghost", onClick: () => C.openChat({ agent: "doppelganger", message: n.trim() ? `Repository: ${n.trim()}. Question: ` : "" }), children: "Ask the Doppelganger agent" })
        ] })
      ] }),
      !s && !(a != null && a.error) && /* @__PURE__ */ e("p", { className: "text-sm text-muted", children: "Paste an answer about your repository and select Check claims. Each `symbol` and file.js:LINE is marked Matches source, Wrong line or Not in repo." }),
      (a == null ? void 0 : a.error) && /* @__PURE__ */ e(c, { children: /* @__PURE__ */ r("p", { role: "alert", className: "text-sm", children: [
        "Check failed: ",
        a.error
      ] }) }),
      s && /* @__PURE__ */ r(u, { children: [
        /* @__PURE__ */ r("div", { className: "grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(150px,1fr))]", children: [
          /* @__PURE__ */ e(i, { label: "Claims", value: s.claims }),
          /* @__PURE__ */ e(i, { label: "Verified", value: s.verified, accent: !0 }),
          /* @__PURE__ */ e(i, { label: "Ghosts", value: s.ghosts }),
          /* @__PURE__ */ e(i, { label: "Drifted lines", value: s.drifted })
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
          s.claims === 0 ? /* @__PURE__ */ e(I, { title: "No checkable claims", description: "Put symbols in backticks or cite file.js:LINE." }) : /* @__PURE__ */ r("table", { className: "w-full text-sm", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { className: "text-left text-muted", children: [
              /* @__PURE__ */ e("th", { className: "py-1", children: "Claim" }),
              /* @__PURE__ */ e("th", { children: "Result" }),
              /* @__PURE__ */ e("th", { children: "Where it is defined" })
            ] }) }),
            /* @__PURE__ */ r("tbody", { children: [
              s.symbols.map((t) => /* @__PURE__ */ r("tr", { className: "border-t", children: [
                /* @__PURE__ */ e("td", { className: "py-1 font-mono", children: t.symbol }),
                /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(b, { variant: y[t.status], children: x[t.status] }) }),
                /* @__PURE__ */ e("td", { className: "font-mono", children: t.definedAt.map((p) => `${p.file}:${p.line}`).join(", ") || "not defined anywhere" })
              ] }, "s" + t.symbol)),
              s.citations.map((t) => /* @__PURE__ */ r("tr", { className: "border-t", children: [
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
  B as default
};
