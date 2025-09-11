// social.js — Social Content Studio functionality

// ==============================
// Config
// ==============================
const SOCIAL_UI_CSS = "social_ui.css";          
const SOCIAL_UI_PARTIAL = "social_ui.html";     

// ==============================
// Asset loaders (same as email.js)
// ==============================
function loadCss(href) {
  return new Promise((resolve, reject) => {
    try {
      const exists = [...document.querySelectorAll('link[rel="stylesheet"]')].some(l => (l.href || "").includes(href));
      if (exists) return resolve();
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.type = "text/css";
      link.href = href;
      link.onload = () => resolve();
      link.onerror = (e) => reject(e);
      document.head.appendChild(link);
    } catch (e) { reject(e); }
  });
}

const TemplateStore = {
  _container: null,
  async load(url) {
    if (this._container) return;
    const res = await fetch(url, { cache: "no-cache" });
    const html = await res.text();
    const host = document.createElement("div");
    host.innerHTML = html;
    this._container = host;

    const toastRoot = this._container.querySelector("#toast-root");
    if (toastRoot && !document.getElementById("toast-root")) {
      const mount = () => document.body.appendChild(toastRoot);
      if (document.readyState !== "loading") mount();
      else document.addEventListener("DOMContentLoaded", mount);
    }
  },
  tpl(id) {
    return this._container?.querySelector(`#${id}`)?.innerHTML || "";
  },
};

// Mini templater: {{ key }}
function renderTpl(tpl, data) {
  return tpl.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_, k) => {
    const key = String(k).trim();
    return data[key] != null ? String(data[key]) : "";
  });
}

// ==============================
// UI helpers (modals, toasts, etc.)
// ==============================
function openFeedbackModal(defaultValue = "") {
  const html = TemplateStore.tpl("tpl-feedback-modal");
  const wrap = document.createElement("div");
  wrap.innerHTML = html;
  const modal = wrap.firstElementChild;
  document.body.appendChild(modal);

  const textarea = modal.querySelector("#feedback-text");
  const errEl = modal.querySelector("#feedback-error");
  const btnSubmit = modal.querySelector("#feedback-submit");
  const btnCancel = modal.querySelector("#feedback-cancel");
  const btnClose = modal.querySelector(".modal-close");

  textarea.value = (defaultValue || "").trim();
  const validate = (v) => (v && v.trim().length >= 10);
  function close() { modal.remove(); }

  setTimeout(() => textarea?.focus(), 0);
  modal.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") { ev.stopPropagation(); close(); }
  });

  btnCancel.addEventListener("click", close);
  btnClose.addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

  return new Promise((resolve) => {
    btnSubmit.addEventListener("click", () => {
      const v = textarea.value || "";
      if (!validate(v)) { errEl.style.display = "block"; return; }
      errEl.style.display = "none";
      resolve(v.trim());
      close();
    });
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) btnSubmit.click();
    });
  });
}

function showToastExt(variant, title, message, timeout = 3800) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const icon = variant === "success" ? "✅" : variant === "warn" ? "⚠️" : variant === "error" ? "❌" : "ℹ️";
  const html = renderTpl(TemplateStore.tpl("tpl-toast"), { variant, title, message, icon });
  const wrap = document.createElement("div");
  wrap.innerHTML = html;
  const node = wrap.firstElementChild;
  root.appendChild(node);
  requestAnimationFrame(() => node.classList.add("show"));
  node.querySelector(".close")?.addEventListener("click", () => node.remove());
  if (timeout > 0) setTimeout(() => node.remove(), timeout);
}

function showInlineCardExt(targetEl, variant, title, bodyHtml) {
  if (!targetEl) return;
  const icon = variant === "success" ? "✅" : variant === "warn" ? "⚠️" : variant === "error" ? "❌" : "ℹ️";
  const html = renderTpl(TemplateStore.tpl("tpl-inline-card"), { variant, title, body: bodyHtml, icon });
  targetEl.innerHTML = html;
}

function showLoadingPanelExt(targetEl, message) {
  if (!targetEl) return;
  const html = renderTpl(TemplateStore.tpl("tpl-loading"), { message: message || "Loading..." });
  targetEl.innerHTML = html;
}

function showReviewBarExt(containerEl) {
  if (!containerEl) return;
  containerEl.hidden = false;
  containerEl.innerHTML = TemplateStore.tpl("tpl-review-bar");
}

// ==============================
// Bootstrap external assets early
// ==============================
(async () => {
  try {
    await loadCss(SOCIAL_UI_CSS);
    await TemplateStore.load(SOCIAL_UI_PARTIAL);
    console.log("[social.js] UI assets loaded:", {
      css: SOCIAL_UI_CSS,
      partial: SOCIAL_UI_PARTIAL,
      hasToast: !!TemplateStore.tpl("tpl-toast"),
      hasInline: !!TemplateStore.tpl("tpl-inline-card"),
      hasLoading: !!TemplateStore.tpl("tpl-loading"),
      hasReview: !!TemplateStore.tpl("tpl-review-bar"),
    });
  } catch (e) {
    console.error("Failed to load UI assets", e);
  }
})();

// ==============================
// Ready log
// ==============================
(function ensureInit() {
  function init() {
    try {
      const btn = document.getElementById("generate-btn");
      console.log("[social.js] DOM ready. Button found?", !!btn);
    } catch (e) {
      console.error("[social.js] init error", e);
    }
  }
  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();

// ==============================
// App logic for Social Content Studio
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const promptInput = document.getElementById("prompt");
  const productNameInput = document.getElementById("product")
  const platformInput = document.getElementById("platform");
  const companyNameInput = document.getElementById("company-name");
  const audienceGroupInput = document.getElementById("audience-group");
  const targetLanguageSelect = document.getElementById("target-language");

  const generateBtn = document.getElementById("generate-btn");
  const previewPanel = document.getElementById("preview-panel");
  const codePanel = document.getElementById("code-panel");
  const humanReview = document.getElementById("human-review");
  
  console.log("[social.js] Wiring handlers. Buttons/containers:", {
    hasBtn: !!generateBtn, 
    hasPreview: !!previewPanel, 
    hasCode: !!codePanel,
    hasHumanReview: !!humanReview
  });

  if (!generateBtn) {
    console.error("[social.js] generate-btn not found. Check page id or script load order.");
    return;
  }

  const tabPreview = document.getElementById("tab-preview");
  const tabCode = document.getElementById("tab-code");

  // Tab switching functionality
  tabPreview?.addEventListener("click", () => {
    tabPreview.classList.add("active");
    tabCode.classList.remove("active");
    previewPanel.hidden = false;
    codePanel.hidden = true;
  });

  tabCode?.addEventListener("click", () => {
    tabCode.classList.add("active");
    tabPreview.classList.remove("active");
    previewPanel.hidden = true;
    codePanel.hidden = false;
  });

  // Human review buttons
  const humanYesBtn = document.getElementById("human-yes");
  const humanNoBtn = document.getElementById("human-no");

  // Loading overlay + skeleton
  function mountLoadingExperience(targetEl, message = "Generating Social Content .........") {
    if (!targetEl) return;
    const overlayHTML = TemplateStore.tpl("tpl-loading-overlay");
    const wrap = document.createElement("div");
    wrap.innerHTML = overlayHTML;
    const overlay = wrap.firstElementChild;
    overlay.dataset.role = "loading-overlay";
    targetEl.style.position = "relative";

    const skHTML = TemplateStore.tpl("tpl-skeleton-social");
    const skWrap = document.createElement("div");
    skWrap.innerHTML = skHTML;
    const skeleton = skWrap.firstElementChild;
    skeleton.dataset.role = "skeleton-social";

    targetEl.innerHTML = "";
    targetEl.appendChild(skeleton);
    targetEl.appendChild(overlay);
  }

  function unmountLoadingExperience(targetEl) {
    if (!targetEl) return;
    targetEl.querySelector('[data-role="loading-overlay"]')?.remove();
    targetEl.querySelector('[data-role="skeleton-social"]')?.remove();
  }

  function showLoading(message = "Generating Social Content .........") {
    mountLoadingExperience(previewPanel, message);
    codePanel.textContent = "// Loading...";
    tabPreview?.click();
  }

  function hideLoading(message = "") {
    unmountLoadingExperience(previewPanel);
    if (message) {
      showInlineCardExt(previewPanel, "info", "Status", `<div>${message}</div>`);
      codePanel.textContent = message;
    }
  }

  // Robust render helper: if server returns a full HTML document, render via iframe
  function renderToPreview(targetEl, html) {
    if (!targetEl) return;
    const content = String(html || "");
    const isFullDocument = /<\s*html[\s>]|<\s*body[\s>]|<\s*head[\s>]/i.test(content);
    if (isFullDocument) {
      const iframe = document.createElement("iframe");
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.style.border = "0";
      // iframe.setAttribute("sandbox", "allow-same-origin allow-popups allow-forms allow-modals allow-pointer-lock allow-presentation");
      iframe.setAttribute(
        "sandbox",
        "allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-pointer-lock allow-presentation"
      );      
      targetEl.innerHTML = "";
      targetEl.appendChild(iframe);
      const doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
      if (doc) {
        doc.open();
        doc.write(content);
        doc.close();
      } else {
        iframe.srcdoc = content;
      }
    } else {
      targetEl.innerHTML = content || "<p>No preview available</p>";
    }
  }

  // Generate Social Content Flow
  async function generateSocialContent() {

    const plat = (platformInput.value || "").trim().toLowerCase();
    const safePlat = plat.replace(/[^a-z0-9_-]/g, "");
    if (!safePlat) {
      showToastExt("warn", "Invalid platform", "Please select a valid platform.");
      return;
    }
    // Corrected: use correct input fields and validation for the form
    const body = {
      platform: [safePlat], // List[str]
      prompt: promptInput.value.trim(), // str
      language: { [safePlat]: targetLanguageSelect.value }, // Dict[str,str]
      user_content: {
        company_name: companyNameInput.value.trim(),
        product_name: productNameInput.value.trim(),
        audience_age: String(audienceGroupInput.value),// use audience group from select
      }
    };
   

    // Validation: check required fields
    if (
      !body.prompt ||
      !body.user_content.company_name ||
      !body.platform[0] ||
      !body.user_content.audience_age ||
      !body.user_content.product_name
    ) {
      showToastExt("warn", "Missing fields", "Please fill in all required fields to generate content.");
      return;
    }


    try {
      showLoading("Generating Social Content .........");

      try {
        console.log("[Payload being sent]", JSON.stringify(body, null, 2));
        const res = await fetch(`${API_BASE_URL}/generate_content/render-${safePlat}-before-human-review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });


        // This code attempts to extract the draft ID from the response headers after submitting the content generation request.
        // It first tries to get the "X-Draft-Id" header, trims it if found, and logs all headers for debugging.
        let currentDraftId = res.headers.get("X-Draft-Id");
        if (typeof currentDraftId === "string") currentDraftId = currentDraftId.trim();

        try {
          const hdrs = [];
          res.headers.forEach((v, k) => hdrs.push([k, v]));
          console.log("[social.js] Before-review headers:", hdrs);
        } catch {}

        const finalHtml = await res.text();
        console.log("=== Final HTML from server ===");
        console.log(finalHtml);

        if ((!currentDraftId || !currentDraftId.length) && finalHtml) {
          const m = finalHtml.match(/data-draft-id="([^"]+)"/i);
          if (m && m[1]) currentDraftId = m[1].trim();
        }

        if (!currentDraftId) {
          showToastExt("error", "No draft reference", "The draft id was not returned by the server.");
          return;
        }

        if (!res.ok || !finalHtml) {
          showInlineCardExt(
            previewPanel,
            "error",
            "Social content render failed",
            `<div><div style="color:#9ca3af; font-size:13px">${res.status} ${res.statusText || ""}</div><div style="margin-top:6px">${finalHtml || "Unknown error occurred."}</div></div>`
          );
          showToastExt("error", "Render failed", `${res.status} ${res.statusText || "Unknown error"}`);
          return;
        }

        renderToPreview(previewPanel, finalHtml);
        codePanel.textContent = finalHtml || "No code available";
        tabPreview?.click();
        showToastExt("success", "Draft ready", "Social content generated successfully.");

        hideLoading();
        humanReview.hidden = false;
        console.log("Draft ID:", currentDraftId);

        // Handle human review responses
        humanNoBtn.onclick = async () => {
          const defaultFb = "Make the content more engaging and add relevant hashtags.";
          const feedback = await openFeedbackModal(defaultFb);
          if (!feedback) {
            showToastExt("warn", "Cancelled", "Feedback was not provided.");
            return;
          }

          try {
            showLoading("Regenerating content...");
            if (!currentDraftId || !currentDraftId.trim()) {
              showToastExt("error", "Missing draft_id", "Draft reference was not found.");
              throw new Error("Missing draft_id from previous step");
            }

            const res2 = await fetch(`${API_BASE_URL}/generate_content/render-${safePlat}-after-human-review`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                platform: [safePlat], // Add platform array
                draft_id: currentDraftId.trim(),
                approved: false, // Add approved flag
                feedback: feedback
              })
            });

            if (!res2.ok) {
              const errText = await res2.text();
              showToastExt("error", "Regenerate failed", `${res2.status} ${res2.statusText || ""}`);
              showInlineCardExt(previewPanel, "error", "Regenerate failed", `<div>${errText}</div>`);
              throw new Error(`Render failed ${res2.status}: ${errText}`);
            }

            const newDraftId = res2.headers.get("X-Draft-Id");
            if (newDraftId) currentDraftId = (newDraftId || "").trim();

            const finalHtml2 = await res2.text();
            renderToPreview(previewPanel, finalHtml2);
            codePanel.textContent = finalHtml2 || "No code available";
            tabPreview?.click();
            showToastExt("success", "Revised", "Content regenerated with feedback.");
            hideLoading();
          } catch (err) {
            console.error("[API] Feedback error", err);
            showToastExt("error", "Feedback failed", err?.message || "Unknown error");
            hideLoading("❌ Feedback submission failed.");
          }
        };

        humanYesBtn.onclick = () => {
          showToastExt("success", "Approved", "Content approved successfully.");
          humanReview.hidden = true;
        };

      } catch (err) {
        hideLoading("❌ Social content render failed.");
        showInlineCardExt(
          previewPanel,
          "error",
          "Social content render failed",
          `<div><div style="color:#9ca3af; font-size:13px">Client error</div><div style="margin-top:6px">${err?.message || "Unknown error occurred."}</div></div>`
        );
        showToastExt("error", "Render error", err?.message || "Unknown error");
        console.error("❌ Render failed:", err);
      }

    } catch (err) {
      hideLoading("❌ Failed to generate content.");
      showToastExt("error", "Generate failed", err?.message || "Unknown error");
      console.error("[API] Error in generate flow", err);
    }
  }

  // Trigger hookup
  (function wireGenerate() {
    function attach() {
      const btn = document.getElementById("generate-btn");
      const form = document.getElementById("content-form");
      const ok = !!btn;
      console.log("[social.js] Attach generate:", { ok, btn });
      if (!ok) {
        console.error("[social.js] generate-btn not found. Verify page contains id='generate-btn'.");
        return;
      }
      
      // Handle form submission
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        console.log("[social.js] Generate clicked (handler)");
        generateSocialContent();
      });
      
      // Also attach to button click for redundancy
      btn.addEventListener("click", () => {
        console.log("[social.js] Generate clicked (button)");
        generateSocialContent();
      });
    }
    if (document.readyState !== "loading") attach();
    else document.addEventListener("DOMContentLoaded", attach);

    if (!window.__clickProbe) {
      window.__clickProbe = true;
      window.addEventListener("click", (e) => {
        const path = e.composedPath ? e.composedPath() : [];
        const top = path && path.length ? path[0] : e.target;
        console.log("[social.js] Click at:", {
          targetId: e.target.id,
          targetClass: e.target.className,
          topId: top && top.id,
          topClass: top && top.className
        });
      }, true);
    }
  })();
});