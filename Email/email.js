// email.js — final clean

// ==============================
// Config
// ==============================
const EMAIL_UI_CSS = "email_ui.css";          // /assets/css/email_ui.css [1]
const EMAIL_UI_PARTIAL = "email_ui.html";     // /assets/html/email_ui.html [22]

// ==============================
// Asset loaders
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
} // [3]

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
}; // [3]

// Mini templater: {{ key }}
function renderTpl(tpl, data) {
  return tpl.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_, k) => {
    const key = String(k).trim();
    return data[key] != null ? String(data[key]) : "";
  });
} // [10]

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
} // [13]

function openEmailModal(defaultValue = "") {
  const html = TemplateStore.tpl("tpl-email-modal");
  const wrap = document.createElement("div");
  wrap.innerHTML = html;
  const modal = wrap.firstElementChild;
  document.body.appendChild(modal);

  const input = modal.querySelector("#recipient-email");
  const errEl = modal.querySelector("#email-error");
  const btnSend = modal.querySelector("#modal-send");
  const btnCancel = modal.querySelector("#modal-cancel");
  const btnClose = modal.querySelector(".modal-close");

  input.value = defaultValue || "";

  function validateEmail(v) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    return re.test(String(v || "").trim());
  } // [10]

  function close() { modal.remove(); }

  setTimeout(() => input?.focus(), 0);
  modal.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") { ev.stopPropagation(); close(); }
  });

  btnCancel.addEventListener("click", close);
  btnClose.addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

  return new Promise((resolve) => {
    btnSend.addEventListener("click", () => {
      const v = input.value.trim();
      if (!validateEmail(v)) { errEl.style.display = "block"; return; }
      errEl.style.display = "none";
      resolve(v);
      close();
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") btnSend.click(); });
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
    await loadCss(EMAIL_UI_CSS);
    await TemplateStore.load(EMAIL_UI_PARTIAL);
    console.log("[email.js] UI assets loaded:", {
      css: EMAIL_UI_CSS,
      partial: EMAIL_UI_PARTIAL,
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
      console.log("[email.js] DOM ready. Button found?", !!btn);
    } catch (e) {
      console.error("[email.js] init error", e);
    }
  }
  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();

// ==============================
// App logic
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const promptInput = document.getElementById("prompt");
  const companyNameInput = document.getElementById("company-name");
  const campaignGoalInput = document.getElementById("campaign-goal");
  const productCampaignInput = document.getElementById("product-campaign");
  const audienceGroupSelect = document.getElementById("audience-group");
  const emailTypeInput = document.getElementById("email-type");
  const senderInfoToggle = document.querySelectorAll("input[name='sender-info-option']");
  const senderInfoFields = document.getElementById("sender-info-fields");
  const senderNameInput = document.getElementById("sender-name");
  const sendertitleInput = document.getElementById("sender-title")
  const senderEmailInput = document.getElementById("sender-email");
  const targetLanguageSelect = document.getElementById("target-language")

  const generateBtn = document.getElementById("generate-btn");
  const previewPanel = document.getElementById("preview-panel");
  const codePanel = document.getElementById("code-panel");
  console.log("[email.js] Wiring handlers. Buttons/containers:", {
    hasBtn: !!generateBtn, hasPreview: !!previewPanel, hasCode: !!codePanel
  });

  if (!generateBtn) {
    console.error("[email.js] generate-btn not found. Check page id or script load order.");
    return;
  }

  const tabPreview = document.getElementById("tab-preview");
  const tabCode = document.getElementById("tab-code");

  senderInfoToggle.forEach(radio => {
    radio.addEventListener("change", () => {
      if (radio.value === "new" && radio.checked) {
        senderInfoFields.style.display = "block";
        senderNameInput.disabled = false;
        senderEmailInput.disabled = false;
        sendertitleInput.disabled = false;
      } else {
        senderInfoFields.style.display = "none";
        senderNameInput.value = "";
        senderEmailInput.value = "";
        sendertitleInput.value = "";
        senderNameInput.disabled = true;
        senderEmailInput.disabled = true;
        sendertitleInput.disabled = true;
      }
    });
  });

  if (!document.querySelector('input[name="sender-info-option"][value="new"]').checked) {
    senderNameInput.disabled = true;
    senderEmailInput.disabled = true;
    sendertitleInput.disabled = true
    senderInfoFields.style.display = "none";
  }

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

  const humanFeedback = document.createElement("div");
  humanFeedback.id = "human-feedback";
  humanFeedback.style.display = "none";
  humanFeedback.style.marginTop = "20px";
  previewPanel.parentNode.appendChild(humanFeedback);

  // Loading overlay + skeleton
  function mountLoadingExperience(targetEl, message = "Generating Email .........") {
    if (!targetEl) return;
    const overlayHTML = TemplateStore.tpl("tpl-loading-overlay");
    const wrap = document.createElement("div");
    wrap.innerHTML = overlayHTML;
    const overlay = wrap.firstElementChild;
    overlay.dataset.role = "loading-overlay";
    targetEl.style.position = "relative";

    const skHTML = TemplateStore.tpl("tpl-skeleton-email");
    const skWrap = document.createElement("div");
    skWrap.innerHTML = skHTML;
    const skeleton = skWrap.firstElementChild;
    skeleton.dataset.role = "skeleton-email";

    targetEl.innerHTML = "";
    targetEl.appendChild(skeleton);
    targetEl.appendChild(overlay);
  }

  function unmountLoadingExperience(targetEl) {
    if (!targetEl) return;
    targetEl.querySelector('[data-role="loading-overlay"]')?.remove();
    targetEl.querySelector('[data-role="skeleton-email"]')?.remove();
  }

  function showLoading(message = "Generating Email .........") {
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

  // Generate Email Flow
  async function generateEmailContent() {
    const emailData = {
      segment_id: 0, // or from UI if dynamic
      user_prompt: promptInput.value.trim(),
      target_language: targetLanguageSelect.value,
      campaign_goal: campaignGoalInput.value.trim(),
      email_type: emailTypeInput.value.trim(),
      email_goal: campaignGoalInput.value.trim(),
      use_saved_sender: document.getElementById("use-saved")?.checked || false, // 👈 ad
      sender_info: {
        name: senderNameInput.value.trim(),
        email: senderEmailInput.value.trim(),
        title: sendertitleInput.value.trim(),
      },
      user_content: {
        company_name: companyNameInput.value.trim(),
        campaign_goal: campaignGoalInput.value.trim(),
      }
    };


    if (!emailData.user_prompt || !emailData.user_content.company_name || !emailData.campaign_goal) {
      showToastExt("warn", "Missing fields", "Please fill in all required fields.");
      return;
    }
    // if (!emailData.sender_info.use_saved_sender && (!emailData.sender_name || !emailData.sender_email)) {
    //   showToastExt("warn", "Sender details needed", "Please provide sender name and email.");
    //   return;
    // }
    

    const humanReviewBox = document.getElementById("human-review");
    function showHumanFeedback() { showReviewBarExt(humanReviewBox); }

    try {
      showLoading("Generating Email .........");

      try {
        // Wait for the final response from the endpoint, including streaming or polling if needed
        let res;
        while (true) {
          res = await fetch(`${API_BASE_URL}/generate_email_content/render-email-before-human-review`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(emailData)
          });

          // If the endpoint returns a status indicating "processing", poll again
          // (Assume server returns 202 for "still processing", 200 for "done", 4xx/5xx for error)
          if (res.status === 202) {
            // Optionally, you can add a delay between polls
            await new Promise(resolve => setTimeout(resolve, 1200));
            continue;
          }
          // If we get a final (ok or error) response, break the loop
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
        let currentDraftId = res.headers.get("X-Draft-Id");
        if (typeof currentDraftId === "string") currentDraftId = currentDraftId.trim();

        try {
          const hdrs = [];
          res.headers.forEach((v, k) => hdrs.push([k, v]));
          console.log("[email.js] Before-review headers:", hdrs);
        } catch {}

        const finalHtml = await res.text();

        if ((!currentDraftId || !currentDraftId.length) && finalHtml) {
          const m = finalHtml.match(/data-draft-id="([^"]+)"/i);
          if (m && m[1]) currentDraftId = m[1].trim();
        } // [3][8]

        if (!currentDraftId) {
          showToastExt("error", "No draft reference", "The draft id was not returned by the server.");
          return;
        }

        if (!res.ok || !finalHtml) {
          showInlineCardExt(
            previewPanel,
            "error",
            "Email render failed",
            `<div><div style="color:#9ca3af; font-size:13px">${res.status} ${res.statusText || ""}</div><div style="margin-top:6px">${finalHtml || "Unknown error occurred."}</div></div>`
          );
          showToastExt("error", "Render failed", `${res.status} ${res.statusText || "Unknown error"}`);
          return;
        }

        previewPanel.innerHTML = finalHtml || "<p>No preview available</p>";
        codePanel.textContent = finalHtml || "No code available";
        tabPreview?.click();
        showToastExt("success", "Draft ready", "Preview generated successfully.");

        hideLoading();
        showHumanFeedback();
        console.log("Draft ID:", currentDraftId);

        if (!window.__emailHandlersBound) {
          window.__emailHandlersBound = true;

          document.addEventListener("click", async (e) => {
            const path = e.composedPath ? e.composedPath() : [e.target];
            const approveEl = path.find?.(el => el?.id === "approve-btn" || el?.closest?.("#approve-btn"))
                              || (e.target.closest && e.target.closest("#approve-btn"));
            if (!approveEl) return;

            try {
              showLoading("Sending email...");
              if (!currentDraftId || !currentDraftId.trim()) {
                showToastExt("error", "Missing draft_id", "Draft reference was not found.");
                throw new Error("Missing draft_id from previous step");
              }

              // const afterReview = await fetch(`${API_BASE_URL}/generate_email_content/render-email-after-human-review`, {
              //   method: "POST",
              //   headers: { "Content-Type": "application/json" },
              //   body: JSON.stringify({ draft_id: currentDraftId.trim(), approved: true, feedback: " " })
              // });

              // if (!afterReview.ok) {
              //   const errText = await afterReview.text();
              //   showToastExt("error", "Finalize failed", `${afterReview.status} ${afterReview.statusText || ""}`);
              //   showInlineCardExt(previewPanel, "error", "Finalize failed", `<div>${errText}</div>`);
              //   throw new Error(`Render failed ${afterReview.status}: ${errText}`);
              // }

              const htmlToSend = finalHtml;

              const lastRecipient = localStorage.getItem("lastRecipient") || "manav.p@ironbook.ai";
              const recipient = await openEmailModal(lastRecipient);
              if (!recipient) {
                showToastExt("warn", "Cancelled", "Email sending was cancelled.");
                hideLoading();
                return;
              }
              localStorage.setItem("lastRecipient", recipient);

              const sendRes = await fetch(`${API_BASE_URL}/generate_email_content/send_email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ html: htmlToSend, to: recipient }),
              });

              if (!sendRes.ok) {
                const sendErr = await sendRes.text();
                showToastExt("error", "Send failed", `${sendRes.status} ${sendRes.statusText || ""}`);
                showInlineCardExt(previewPanel, "error", "Email send failed", `<div>${sendErr}</div>`);
                throw new Error(`Send email failed ${sendRes.status}: ${sendErr}`);
              }

              showToastExt("success", "Email sent", "Email delivered successfully.");
              previewPanel.innerHTML = htmlToSend || "<p>No preview available</p>";
              codePanel.textContent = htmlToSend || "No code available";
              tabPreview?.click();
            } catch (err) {
              console.error("[API] Approval error", err);
              showToastExt("error", "Failed to send", err?.message || "Unknown error");
            } finally {
              hideLoading();
              if (humanReviewBox) humanReviewBox.hidden = true;
            }
          });

          document.addEventListener("click", async (e) => {
            const path = e.composedPath ? e.composedPath() : [e.target];
            const reviseEl = path.find?.(el => el?.id === "revise-btn" || el?.closest?.("#revise-btn"))
                             || (e.target.closest && e.target.closest("#revise-btn"));
            if (!reviseEl) return;

            const defaultFb = "Make the opening stronger and add a bulleted benefits section.";
            const feedback = await openFeedbackModal(defaultFb);
            if (!feedback) {
              showToastExt("warn", "Cancelled", "Feedback was not provided.");
              return;
            }

            try {
              showLoading("Regenerating draft...");
              if (!currentDraftId || !currentDraftId.trim()) {
                showToastExt("error", "Missing draft_id", "Draft reference was not found.");
                throw new Error("Missing draft_id from previous step");
              }

              const res2 = await fetch(`${API_BASE_URL}/generate_email_content/render-email-after-human-review`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ draft_id: currentDraftId.trim(), approved: false, feedback })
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
              previewPanel.innerHTML = finalHtml2 || "<p>No preview available</p>";
              codePanel.textContent = finalHtml2 || "No code available";
              tabPreview?.click();
              showToastExt("success", "Revised", "Draft regenerated with feedback.");

              hideLoading();
              showHumanFeedback();
              console.log("Draft ID:", currentDraftId);
            } catch (err) {
              console.error("[API] Feedback error", err);
              showToastExt("error", "Feedback failed", err?.message || "Unknown error");
              hideLoading("❌ Feedback submission failed.");
            }
          });
        }

      } catch (err) {
        hideLoading("❌ Email render failed.");
        showInlineCardExt(
          previewPanel,
          "error",
          "Email render failed",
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
      const ok = !!btn;
      console.log("[email.js] Attach generate:", { ok, btn });
      if (!ok) {
        console.error("[email.js] generate-btn not found. Verify page contains id='generate-btn'.");
        return;
      }
      btn.addEventListener("click", () => {
        console.log("[email.js] Generate clicked (handler)");
        generateEmailContent();
      });
    }
    if (document.readyState !== "loading") attach();
    else document.addEventListener("DOMContentLoaded", attach);

    if (!window.__clickProbe) {
      window.__clickProbe = true;
      window.addEventListener("click", (e) => {
        const path = e.composedPath ? e.composedPath() : [];
        const top = path && path.length ? path : e.target; // fixed [13]
        console.log("[email.js] Click at:", {
          targetId: e.target.id,
          targetClass: e.target.className,
          topId: top && top.id,
          topClass: top && top.className
        });
      }, true);
    }
  })();
});
