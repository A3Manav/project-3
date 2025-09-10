// app.js — page2 (registration/uploads) + page3 (platform selection)

// ==============================
// Config
// ==============================
const BASE_URL = window.BASE_URL || "http://localhost:8000";  // change if needed

// ==============================
// Small helpers
// ==============================
function formatBytes(n) {
  if (!Number.isFinite(n)) return String(n);
  if (n < 1024) return `${n} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
} // [3]

function setLS(key, value) { localStorage.setItem(key, JSON.stringify(value)); } // [19]
function getLS(key, fallback = null) { const raw = localStorage.getItem(key); try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } } // [19]

function downloadJSON(obj, filename = `upload_${Date.now()}.json`) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);                           // [18][6]
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  URL.revokeObjectURL(url); a.remove();
} // [6][8]

// ==============================
// Shared upload function
// ==============================
async function uploadPdf(file) {
  const fd = new FormData();               // build multipart body [2]
  fd.append("file", file);                 // backend expects a single 'file' field
  const res = await fetch(`${BASE_URL}/add-data/upload`, {
    method: "POST",
    body: fd,                              // DO NOT set Content-Type header [1][4]
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText} ${err}`);
  }
  return res.json();                       // JSON as specified in your example
} // [3]

// ==============================
// Page 2: Registration + Uploads
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registration-form");
  const submitBtn = document.getElementById("submit-btn");

  // Inputs
  const companyName = document.getElementById("company-name");
  const companyMission = document.getElementById("company-mission");
  const targetAudience = document.getElementById("target-audience");

  // File inputs and filename badges (optional)
  const psInput = document.getElementById("product-service-file");
  const pfInput = document.getElementById("profile-file");
  const sgInput = document.getElementById("style-guide-file");

  // Click label to open file
  document.querySelectorAll(".file-label").forEach(label => {
    label.addEventListener("click", () => {
      const forId = label.getAttribute("for");
      const el = forId && document.getElementById(forId);
      el?.click();
    });
  });

  // Simple front-end validation on choose
  function validatePdfOnSelect(input) {
    input?.addEventListener("change", () => {
      const f = input.files?.[0];
      if (!f) return;
      if (f.type !== "application/pdf") {
        alert("Please select a PDF file");
        input.value = "";
      }
    });
  }
  validatePdfOnSelect(psInput);
  validatePdfOnSelect(pfInput);
  validatePdfOnSelect(sgInput);

  // Metadata render
  function renderMeta(container, apiJson, slotKey) {
    if (!container) return;
    const { status, metadata, ingestion_result } = apiJson || {};
    const md = ingestion_result?.metadata || metadata || {};
    const filename = md.filename || "file.pdf";
    const type = md.content_type || "application/pdf";
    const size = md.size != null ? formatBytes(md.size) : "—";
    const time = md.upload_time || "—";
    const docId = ingestion_result?.document_id ?? "—";
    const chunks = ingestion_result?.chunk_count ?? (ingestion_result?.chunk_ids?.length ?? "—");

    container.innerHTML = `
      <div style="border:1px solid rgba(0,208,255,0.35); border-radius:16px; padding:12px; background: rgba(0,208,255,0.06); color:#e6f4ff">
        <div style="font-weight:800; letter-spacing:.3px; margin-bottom:6px">Upload Complete</div>
        <div style="font-size:13px; line-height:1.5">
          <div>Status: <strong>${status || "success"}</strong></div>
          <div>Filename: <strong>${filename}</strong></div>
          <div>Type: <strong>${type}</strong></div>
          <div>Size: <strong>${size}</strong></div>
          <div>Uploaded: <strong>${time}</strong></div>
          <div>Document ID: <strong>${docId}</strong></div>
          <div>Chunks: <strong>${chunks}</strong></div>
        </div>
        <div style="margin-top:8px; display:flex; gap:8px">
          <button type="button" id="${slotKey}-download" style="all:unset; cursor:pointer; padding:8px 12px; border-radius:10px; background:linear-gradient(90deg,#00ffe7,#007bff); color:#00161a; font-weight:800">Download JSON</button>
          <button type="button" id="${slotKey}-clear" style="all:unset; cursor:pointer; padding:8px 12px; border-radius:10px; background:rgba(255,0,0,.15); color:#ffd7d7; font-weight:800">Clear</button>
        </div>
      </div>
    `;
    document.getElementById(`${slotKey}-download`)?.addEventListener("click", () => {
      downloadJSON(apiJson, `${filename}.metadata.json`);
    }); // [6]
    document.getElementById(`${slotKey}-clear`)?.addEventListener("click", () => {
      setLS(slotKey, null);
      container.innerHTML = "";
    });
  }

  // Create three containers under each file-row to show metadata
  function ensureMetaDiv(afterInputEl, id) {
    let d = document.getElementById(id);
    if (!d) {
      d = document.createElement("div");
      d.id = id;
      d.style.marginTop = "8px";
      afterInputEl?.parentElement?.appendChild(d);
    }
    return d;
  }
  const metaPS = ensureMetaDiv(psInput, "meta-product-service");
  const metaPF = ensureMetaDiv(pfInput, "meta-profile");
  const metaSG = ensureMetaDiv(sgInput, "meta-style-guide");

  // Restore previous metadata (if any)
  const savedPS = getLS("upload_product_service");
  const savedPF = getLS("upload_profile");
  const savedSG = getLS("upload_style_guide");
  if (savedPS) renderMeta(metaPS, savedPS, "upload_product_service");
  if (savedPF) renderMeta(metaPF, savedPF, "upload_profile");
  if (savedSG) renderMeta(metaSG, savedSG, "upload_style_guide");

  // Upload flow for each input, run automatically on submit if not already uploaded
  async function runUpload(slotKey, inputEl, metaEl) {
    const f = inputEl?.files?.[0];
    if (!f) return null;
    if (f.type !== "application/pdf") { alert("Please select a PDF file"); return null; }
    const res = await uploadPdf(f);                   // POST single file [1]
    setLS(slotKey, res);                              // cache in localStorage [20][19]
    renderMeta(metaEl, res, slotKey);
    return res;
  }

  // Submit: save company info and upload any chosen PDFs, then go to page3
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const companyData = {
      name: companyName?.value?.trim() || "",
      mission: companyMission?.value?.trim() || "",
      targetAudience: targetAudience?.value || ""
    };
    if (!companyData.name || !companyData.mission || !companyData.targetAudience) {
      alert("Please fill in all required fields");
      return;
    }
    setLS("companyData", companyData);                // persist registration [19]

    const original = submitBtn?.textContent;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Uploading…"; }

    try {
      const tasks = [];
      if (psInput?.files?.length > 0 && !getLS("upload_product_service")) {
        tasks.push(runUpload("upload_product_service", psInput, metaPS));
        console.log("[upload] ready");
      }
      if (pfInput?.files?.length > 0 && !getLS("upload_profile")) {
        tasks.push(runUpload("upload_profile", pfInput, metaPF));
      }
      if (sgInput?.files?.length > 0 && !getLS("upload_style_guide")) {
        tasks.push(runUpload("upload_style_guide", sgInput, metaSG));
      }
      if (tasks.length) await Promise.allSettled(tasks);      

      alert(`✅ Registration saved for: ${companyData.name}`);
      window.location.href = "page3.html";
    } catch (err) {
      console.error("Upload error:", err);
      alert(`Upload failed: ${err?.message || err}`);
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = original || "Complete Registration"; }
    }
  });
});

// ==============================
// Page 3: Platform selection + routing
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const items = document.querySelectorAll(".item");
  items.forEach(item => {
    item.addEventListener("click", () => {
      items.forEach(i => i.classList.remove("selected"));
      item.classList.add("selected");
    });
  });

  const cta = document.querySelector(".cta");
  cta?.addEventListener("click", (e) => {
    e.preventDefault();
    const selected = document.querySelector(".item.selected .label");
    if (!selected) {
      alert("Please select a platform first");
      return;
    }
    const platform = selected.textContent.trim().toLowerCase();
    localStorage.setItem("selectedPlatform", platform); // carry forward context [21]
    if (platform === "email") window.location.href = "page5.html";
    else window.location.href = "page4.html";
  });
});
