import { jsxs as a, Fragment as u, jsx as e } from "react/jsx-runtime";
import { useAppApi as w, useChatLauncher as A } from "@kirocrew/app-sdk";
import { PageHeader as j, Card as o, CardTitle as f, Input as S, Btn as g, StatCard as s, EmptyState as D, Badge as b } from "@kirocrew/app-sdk/ui";
import { useState as i } from "react";
const E = "/apps/doppelganger-crew/api", y = { verified: "success", drifted: "warning", ghost: "danger" };
function F() {
  const x = w(), C = A(), [n, N] = i(""), [c, k] = i(""), [d, h] = i(!1), [r, m] = i(null);
  async function v() {
    h(!0);
    try {
      m(await x.post(`${E}/check`, { path: n.trim(), answer: c }));
    } catch (t) {
      m({ error: t instanceof Error ? t.message : String(t) });
    } finally {
      h(!1);
    }
  }
  const l = r == null ? void 0 : r.result;
  return /* @__PURE__ */ a(u, { children: [
    /* @__PURE__ */ e(j, { title: "Doppelganger Crew", subtitle: "Check what an agent says about your repository against the source" }),
    /* @__PURE__ */ a("div", { className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0 space-y-4", children: [
      /* @__PURE__ */ a(o, { children: [
        /* @__PURE__ */ e(f, { children: "Agent answer to check" }),
        /* @__PURE__ */ e("label", { className: "text-sm text-muted block mb-1", htmlFor: "dc-path", children: "Repository path (absolute, local checkout)" }),
        /* @__PURE__ */ e(S, { id: "dc-path", value: n, onChange: (t) => N(t.target.value), placeholder: "/path/to/repo" }),
        /* @__PURE__ */ e("label", { className: "text-sm text-muted block mt-3 mb-1", htmlFor: "dc-answer", children: "Answer text (symbols in `backticks`, citations as file.js:LINE)" }),
        /* @__PURE__ */ e("textarea", { id: "dc-answer", className: "w-full min-h-[140px] rounded-md border p-2 text-sm font-mono bg-transparent", value: c, onChange: (t) => k(t.target.value) }),
        /* @__PURE__ */ a("div", { className: "flex gap-2 mt-3", children: [
          /* @__PURE__ */ e(g, { onClick: v, disabled: d || !n.trim() || !c.trim(), children: d ? "Checking…" : "Check claims" }),
          /* @__PURE__ */ e(g, { variant: "ghost", onClick: () => C({ agent: "doppelganger", message: n.trim() ? `Repository: ${n.trim()}

` : "" }), children: "Ask the Doppelganger agent" })
        ] })
      ] }),
      (r == null ? void 0 : r.error) && /* @__PURE__ */ e(o, { children: /* @__PURE__ */ a("p", { role: "alert", className: "text-sm", children: [
        "Check failed: ",
        r.error
      ] }) }),
      l && /* @__PURE__ */ a(u, { children: [
        /* @__PURE__ */ a("div", { className: "grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(150px,1fr))]", children: [
          /* @__PURE__ */ e(s, { label: "Claims", value: l.claims }),
          /* @__PURE__ */ e(s, { label: "Verified", value: l.verified, accent: !0 }),
          /* @__PURE__ */ e(s, { label: "Ghosts", value: l.ghosts }),
          /* @__PURE__ */ e(s, { label: "Drifted lines", value: l.drifted })
        ] }),
        (r == null ? void 0 : r.repo) && /* @__PURE__ */ a("p", { className: "text-xs text-muted", children: [
          "Read ",
          r.repo.fileCount,
          " files, ",
          r.repo.definitionCount,
          " definitions",
          r.repo.truncated ? " (truncated at 2,000 files)" : "",
          "."
        ] }),
        /* @__PURE__ */ a(o, { children: [
          /* @__PURE__ */ e(f, { children: "Claims" }),
          l.claims === 0 ? /* @__PURE__ */ e(D, { title: "No checkable claims", description: "Put symbols in backticks or cite file.js:LINE." }) : /* @__PURE__ */ a("table", { className: "w-full text-sm", children: [
            /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ a("tr", { className: "text-left text-muted", children: [
              /* @__PURE__ */ e("th", { className: "py-1", children: "Claim" }),
              /* @__PURE__ */ e("th", { children: "Status" }),
              /* @__PURE__ */ e("th", { children: "Source" })
            ] }) }),
            /* @__PURE__ */ a("tbody", { children: [
              l.symbols.map((t) => /* @__PURE__ */ a("tr", { className: "border-t", children: [
                /* @__PURE__ */ e("td", { className: "py-1 font-mono", children: t.symbol }),
                /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(b, { variant: y[t.status], children: t.status }) }),
                /* @__PURE__ */ e("td", { className: "font-mono", children: t.definedAt.map((p) => `${p.file}:${p.line}`).join(", ") || "not defined anywhere" })
              ] }, "s" + t.symbol)),
              l.citations.map((t) => /* @__PURE__ */ a("tr", { className: "border-t", children: [
                /* @__PURE__ */ e("td", { className: "py-1 font-mono", children: t.citation }),
                /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(b, { variant: y[t.status], children: t.status }) }),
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
