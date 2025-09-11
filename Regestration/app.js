// app.js — auto-upload with single-flight, loader on label, disable-after-success

const BASE_URL = window.BASE_URL || "http://localhost:8000";

// ---------- utils ----------
function formatBytes(n) {
  if (!Number.isFinite(n)) return String(n);
  if (n < 1024) return `${n} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

// ---- Reset helpers ----
function clearUploadSlot(slotKey, inputEl, labelEl) {
  // Remove saved response
  localStorage.removeItem(slotKey); // [13]
  // Re-enable input
  if (inputEl) {
    inputEl.disabled = false;
    delete inputEl.dataset.locked;
    inputEl.value = ""; // also clears file input selection [6]
  }
  // Restore label text/state
  if (labelEl) {
    labelEl.innerHTML = "";
    labelEl.textContent = "Upload";
    labelEl.style.pointerEvents = "";
    labelEl.style.opacity = "";
    labelEl.title = "";
  }
}

function resetRegistrationState() {
  // Clear company data and upload slots from storage
  localStorage.removeItem("companyData"); // [13]
  localStorage.removeItem("upload_product_service"); // [13]
  localStorage.removeItem("upload_profile"); // [13]
  localStorage.removeItem("upload_style_guide"); // [13]

  // Reset the form fields to defaults
  const form = document.getElementById("registration-form");
  if (form) form.reset(); // resets values, not disabled attributes [9]

  // Re-enable inputs and restore labels
  const psInput = document.getElementById("product-service-file");
  const pfInput = document.getElementById("profile-file");
  const sgInput = document.getElementById("style-guide-file");

  const psLabel = findLabelForInput(psInput);
  const pfLabel = findLabelForInput(pfInput);
  const sgLabel = findLabelForInput(sgInput);

  clearUploadSlot("upload_product_service", psInput, psLabel); // [13][6]
  clearUploadSlot("upload_profile", pfInput, pfLabel); // [13][6]
  clearUploadSlot("upload_style_guide", sgInput, sgLabel); // [13][6]
}

// Optional: clear just the saved keys by prefix if adding more in future
function clearLocalStorageByPrefix(prefix) {
  Object.keys(localStorage).forEach(k => { if (k.startsWith(prefix)) localStorage.removeItem(k); }); // [10][20]
}


// Saves page2.html data + upload metadata into a file named "register.json"
async function saveRegistrationToFile() {
  // Read current company data from inputs (mirrors submit handler)
  const companyName = document.getElementById("company-name");
  const companyMission = document.getElementById("company-mission");
  const targetAudience = document.getElementById("target-audience");

  const companyData = {
    name: companyName?.value?.trim() || "",
    mission: companyMission?.value?.trim() || "",
    targetAudience: targetAudience?.value || ""
  };

  // Pull previously saved upload responses from localStorage
  const ps = getLS("upload_product_service");
  const pf = getLS("upload_profile");
  const sg = getLS("upload_style_guide");

  // Build export payload
  const payload = {
    companyData,
    uploads: {
      product_service: ps || null,
      profile: pf || null,
      style_guide: sg || null,
    },
    exported_at: new Date().toISOString()
  };

  // Create JSON blob and trigger download as register.json
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }); // [15]
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); // [11]
  a.download = "register.json"; // [11]
  document.body.appendChild(a);
  a.click(); // [11]
  setTimeout(() => {
    URL.revokeObjectURL(a.href); // [11]
    a.remove();
  }, 1000);
}

function showBeautifulAlert(message, type = "success", onClose = null) {
  // Create overlay
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
  overlay.style.display = "flex";
  overlay.style.justifyContent = "center";
  overlay.style.alignItems = "center";
  overlay.style.zIndex = "2000";
  overlay.style.backdropFilter = "blur(5px)";
  
  // Create alert container
  const alertContainer = document.createElement("div");
  alertContainer.style.background = "var(--card-bg)";
  alertContainer.style.border = "1px solid var(--card-border)";
  alertContainer.style.borderRadius = "24px";
  alertContainer.style.padding = "30px";
  alertContainer.style.width = "90%";
  alertContainer.style.maxWidth = "400px";
  alertContainer.style.boxShadow = "0 15px 35px rgba(0, 255, 255, 0.2)";
  alertContainer.style.textAlign = "center";
  alertContainer.style.animation = "fadeIn 0.3s ease-out";
  
  // Create icon based on type
  const icon = document.createElement("div");
  icon.style.fontSize = "50px";
  icon.style.marginBottom = "20px";
  icon.style.background = type === "success" 
    ? "linear-gradient(135deg, #00ff9d, #00ffe7)" 
    : "linear-gradient(135deg, #ff3366, #ff4da6)";
  icon.style.backgroundClip = "text";
  icon.style.webkitBackgroundClip = "text";
  icon.style.webkitTextFillColor = "transparent";
  icon.innerHTML = type === "success" ? "✅" : "❌";
  
  // Create message
  const messageElement = document.createElement("div");
  messageElement.textContent = message;
  messageElement.style.color = "var(--text-primary)";
  messageElement.style.fontSize = "18px";
  messageElement.style.marginBottom = "25px";
  messageElement.style.lineHeight = "1.5";
  
  // Create OK button
  const okButton = document.createElement("button");
  okButton.textContent = "OK";
  okButton.style.padding = "12px 30px";
  okButton.style.borderRadius = "var(--radius-btn)";
  okButton.style.fontWeight = "600";
  okButton.style.fontSize = "var(--font-body)";
  okButton.style.background = "linear-gradient(90deg, var(--accent-1), var(--accent-2))";
  okButton.style.color = "#fff";
  okButton.style.border = "none";
  okButton.style.cursor = "pointer";
  okButton.style.transition = "transform .18s ease, box-shadow .18s ease";
  
  // Button hover effect
  okButton.addEventListener("mouseenter", () => {
    okButton.style.transform = "scale(1.05)";
    okButton.style.boxShadow = "0 0 24px rgba(0,255,255,0.5), 0 0 48px rgba(123,92,255,0.5)";
  });
  
  okButton.addEventListener("mouseleave", () => {
    okButton.style.transform = "scale(1)";
    okButton.style.boxShadow = "none";
  });
  
  // Button click handler
  const closeAlert = () => {
    document.body.removeChild(overlay);
    document.removeEventListener("keydown", handleEscape);
    if (onClose && typeof onClose === "function") {
      onClose();
    }
  };
  
  okButton.addEventListener("click", closeAlert);
  
  // Assemble the alert
  alertContainer.appendChild(icon);
  alertContainer.appendChild(messageElement);
  alertContainer.appendChild(okButton);
  overlay.appendChild(alertContainer);
  
  // Add to document
  document.body.appendChild(overlay);
  
  // Add fadeIn animation
  const style = document.createElement("style");
  style.textContent = `
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
  
  // Focus the button for keyboard accessibility
  setTimeout(() => okButton.focus(), 100);
  
  // Close on escape key
  const handleEscape = (e) => {
    if (e.key === "Escape") {
      closeAlert();
    }
  };
  document.addEventListener("keydown", handleEscape);
  
  // Close on overlay click
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeAlert();
    }
  });
}

// Replace the standard alert in the submit handler with:
// showBeautifulAlert(`✅ Registration saved for: ${companyData.name}`);

function setLS(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function getLS(key, fallback = null) { 
  const raw = localStorage.getItem(key); 
  try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } 
}

function downloadJSON(obj, filename = `upload_${Date.now()}.json`) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; 
  a.download = filename; 
  document.body.appendChild(a); 
  a.click();
  URL.revokeObjectURL(url); 
  a.remove();
}

// ---------- network ----------
async function uploadPdf(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${BASE_URL}/add-data/upload`, { method: "POST", body: fd });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText} ${err}`);
  }
  return res.json();
}

// ---------- state: single-flight gate ----------
let uploading = false; // no parallel client uploads

function lockUploads() { uploading = true; }
function unlockUploads() { uploading = false; }
function isLocked() { return uploading; }

// ---------- UI helpers ----------
function findLabelForInput(inputEl) {
  if (!inputEl?.id) return null;
  return document.querySelector(`label[for="${inputEl.id}"]`);
}

function setLabelLoading(labelEl) {
  if (!labelEl) return;
  labelEl.dataset.prevText = labelEl.textContent;
  labelEl.textContent = "";
  labelEl.style.pointerEvents = "none";
  labelEl.insertAdjacentHTML("afterbegin", `
    <span class="spinner" style="
      display:inline-block; width:14px; height:14px; border-radius:50%;
      border:2px solid #00ffe7; border-top-color: transparent; margin-right:8px;
      animation: spin 0.9s linear infinite;
    "></span>
    <span>Uploading…</span>
  `);
}

function clearLabelLoading(labelEl, newText) {
  if (!labelEl) return;
  labelEl.innerHTML = "";
  labelEl.textContent = newText || labelEl.dataset.prevText || "Upload";
  labelEl.style.pointerEvents = "";
}

function labelDone(labelEl, filename) {
  if (!labelEl) return;
  labelEl.innerHTML = `
    <span style="margin-right:6px">✅</span>
    <span title="${filename}">${filename.length > 20 ? filename.substring(0, 17) + '...' : filename}</span>
  `;
  labelEl.style.pointerEvents = "none";
}

function disableAllInputs(inputs, labels, reason = "Please wait…") {
  inputs.forEach(inp => { if (!inp.disabled) inp.disabled = true; });
  labels.forEach(lab => { if (lab) { lab.style.opacity = "0.6"; lab.style.pointerEvents = "none"; lab.title = reason; } });
}

function enableAllInputs(inputs, labels) {
  inputs.forEach(inp => { if (!inp.dataset.locked) inp.disabled = false; });
  labels.forEach(lab => { if (lab) { lab.style.opacity = ""; lab.style.pointerEvents = ""; lab.title = ""; } });
}

// Create or get metadata container under the file row
function ensureMetaDiv(inputEl, id) {
  let d = document.getElementById(id);
  if (!d) {
    d = document.createElement("div");
    d.id = id;
    d.style.marginTop = "8px";
    inputEl?.parentElement?.appendChild(d);
  }
  return d;
}

// Show metadata in a popup with download and continue options
function showMetadataPopup(apiJson, slotKey, callback) {
  const { status, metadata, ingestion_result } = apiJson || {};
  const md = ingestion_result?.metadata || metadata || {};
  const filename = md.filename || "file.pdf";
  const type = md.content_type || "application/pdf";
  const size = md.size != null ? formatBytes(md.size) : "—";
  const time = md.upload_time || "—";
  const docId = ingestion_result?.document_id ?? "—";
  const chunks = ingestion_result?.chunk_count ?? (ingestion_result?.chunk_ids?.length ?? "—");
  
  // Create popup overlay
  const popupOverlay = document.createElement("div");
  popupOverlay.style.position = "fixed";
  popupOverlay.style.top = "0";
  popupOverlay.style.left = "0";
  popupOverlay.style.width = "100%";
  popupOverlay.style.height = "100%";
  popupOverlay.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
  popupOverlay.style.display = "flex";
  popupOverlay.style.justifyContent = "center";
  popupOverlay.style.alignItems = "center";
  popupOverlay.style.zIndex = "1000";
  popupOverlay.style.backdropFilter = "blur(5px)";
  
  // Create popup content
  const popupContent = document.createElement("div");
  popupContent.style.background = "var(--card-bg)";
  popupContent.style.border = "1px solid var(--card-border)";
  popupContent.style.borderRadius = "20px";
  popupContent.style.padding = "25px";
  popupContent.style.width = "90%";
  popupContent.style.maxWidth = "500px";
  popupContent.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.3)";
  popupContent.style.maxHeight = "80vh";
  popupContent.style.overflowY = "auto";
  
  popupContent.innerHTML = `
    <h2 style="margin-top: 0; text-align: center; color: var(--accent-1);">Upload Complete</h2>
    <div style="border:1px solid rgba(0,208,255,0.35); border-radius:14px; padding:15px; background: rgba(0,208,255,0.06); color:#e6f4ff; margin-bottom: 20px;">
      <div style="font-weight:800; letter-spacing:.2px; margin-bottom:10px; text-align: center;">File Details</div>
      <div style="font-size:14px; line-height:1.6">
        <div><strong>Status:</strong> ${status || "success"}</div>
        <div><strong>Filename:</strong> ${filename}</div>
        <div><strong>Type:</strong> ${type}</div>
        <div><strong>Size:</strong> ${size}</div>
        <div><strong>Uploaded:</strong> ${time}</div>
        <div><strong>Document ID:</strong> ${docId}</div>
        <div><strong>Chunks:</strong> ${chunks}</div>
      </div>
    </div>
    <div style="display: flex; justify-content: space-between; gap: 15px;">
      <button id="download-metadata-btn" style="
        flex: 1;
        padding: 12px;
        border-radius: var(--radius-btn);
        font-weight: 600;
        font-size: var(--font-body);
        background: linear-gradient(90deg, var(--accent-1), var(--accent-2));
        color: #fff;
        border: none;
        cursor: pointer;
        text-align: center;
        transition: transform .18s ease, box-shadow .18s ease;
      ">Download JSON</button>
      <button id="continue-btn" style="
        flex: 1;
        padding: 12px;
        border-radius: var(--radius-btn);
        font-weight: 600;
        font-size: var(--font-body);
        background: transparent;
        color: var(--accent-1);
        border: 2px solid var(--accent-1);
        cursor: pointer;
        text-align: center;
        transition: transform .18s ease, box-shadow .18s ease;
      ">Continue</button>
    </div>
  `;
  
  // Add event listeners
  popupContent.querySelector("#download-metadata-btn").addEventListener("click", () => {
    downloadJSON(apiJson, `${filename}.metadata.json`);
  });
  
  popupContent.querySelector("#continue-btn").addEventListener("click", () => {
    document.body.removeChild(popupOverlay);
    if (callback) callback();
  });
  
  // Close popup when clicking outside
  popupOverlay.addEventListener("click", (e) => {
    if (e.target === popupOverlay) {
      document.body.removeChild(popupOverlay);
      if (callback) callback();
    }
  });
  
  popupOverlay.appendChild(popupContent);
  document.body.appendChild(popupOverlay);
}

// ---------- page logic ----------
(function init() {
  const isPage2 = !!document.getElementById("registration-form");
  const isPage3 = !!document.querySelector(".cta");

  if (isPage2) initPage2();
  if (isPage3) initPage3();
})();

function initPage2() {
  const form = document.getElementById("registration-form");
  const submitBtn = document.getElementById("submit-btn");

  const companyName = document.getElementById("company-name");
  const companyMission = document.getElementById("company-mission");
  const targetAudience = document.getElementById("target-audience");

  const psInput = document.getElementById("product-service-file");
  const pfInput = document.getElementById("profile-file");
  const sgInput = document.getElementById("style-guide-file");

  const psLabel = findLabelForInput(psInput);
  const pfLabel = findLabelForInput(pfInput);
  const sgLabel = findLabelForInput(sgInput);

  // click labels -> open picker
  [psLabel, pfLabel, sgLabel].forEach((lab, i) => {
    lab?.addEventListener("click", (e) => {
      const inp = i === 0 ? psInput : i === 1 ? pfInput : sgInput;
      if (inp?.disabled) { e.preventDefault(); return; }
      inp?.click();
    });
  });

  const metaPS = ensureMetaDiv(psInput, "meta-product-service");
  const metaPF = ensureMetaDiv(pfInput, "meta-profile");
  const metaSG = ensureMetaDiv(sgInput, "meta-style-guide");

  const resetBtn = document.getElementById("reset-registration");
  resetBtn?.addEventListener("click", () => {
    resetRegistrationState(); // custom reset to also re-enable/clear file inputs [10][7]
    showBeautifulAlert("Form reset. Enter new company details.", "success");
  });

  const topRefresh = document.getElementById("reset-registration");
  const bottomRefresh = document.getElementById("reset-registration-bottom");

  function spinAndReset(btn) {
    if (!btn) return;
    // trigger spin
    btn.classList.remove("is-rotating"); // restart animation if clicked quickly [2]
    // force reflow to allow re-adding class
    void btn.offsetWidth;
    btn.classList.add("is-rotating");

    // perform full reset
    resetRegistrationState(); // clears storage + re-enables inputs + restores labels [22]
    showBeautifulAlert("Form cleared. Ready for a new company.", "success");
  }

  topRefresh?.addEventListener("click", () => spinAndReset(topRefresh));
  bottomRefresh?.addEventListener("click", () => spinAndReset(bottomRefresh));
  // // Restore saved metadata and lock successful inputs
  // const restore = (slotKey, inputEl, labelEl, metaEl) => {
  //   const saved = getLS(slotKey);
  //   if (saved) {
  //     const fname = saved?.ingestion_result?.metadata?.filename || saved?.metadata?.filename;
  //     if (inputEl) {
  //       inputEl.disabled = true;
  //       inputEl.dataset.locked = "1";
  //     }
  //     labelDone(labelEl, fname || "Uploaded");
  //   }
  // };
  // restore("upload_product_service", psInput, psLabel, metaPS);
  // restore("upload_profile",        pfInput, pfLabel, metaPF);
  // restore("upload_style_guide",    sgInput, sgLabel, metaSG);

  // Auto-upload on selection with single-flight
  async function handleAutoUpload(slotKey, inputEl, labelEl, metaEl) {
    inputEl?.addEventListener("change", async () => {
      const files = inputEl.files;
      if (!files || files.length === 0) return;
      const file = files[0];
      
      // Check if file is PDF
      if (file.type !== "application/pdf") { 
        showBeautifulAlert("Please select a PDF file"); 
        inputEl.value = ""; 
        return; 
      }

      // single-flight gate
      if (isLocked()) { 
        showBeautifulAlert("Another upload is in progress. Please wait…"); 
        inputEl.value = ""; 
        return; 
      }

      try {
        // Lock all inputs
        lockUploads();
        setLabelLoading(labelEl);
        disableAllInputs([psInput, pfInput, sgInput], [psLabel, pfLabel, sgLabel], "Uploading…");

        const res = await uploadPdf(file);
        setLS(slotKey, res);

        // Show metadata popup instead of rendering inline
        showMetadataPopup(res, slotKey, () => {
          // This callback runs when the popup is closed
          // Lock this input permanently after success
          inputEl.disabled = true;
          inputEl.dataset.locked = "1";
          labelDone(labelEl, file.name);
          inputEl.value = ""; // clear selection
        });

      } catch (err) {
        console.error("[upload] failed", slotKey, err);
        alert(`Upload failed: ${err?.message || err}`);
        // restore label text
        clearLabelLoading(labelEl, "Upload");
      } finally {
        unlockUploads();
        // Re-enable other inputs that are not locked by success
        enableAllInputs([psInput, pfInput, sgInput], [psLabel, pfLabel, sgLabel]);
      }
    });
  }

  handleAutoUpload("upload_product_service", psInput, psLabel, metaPS);
  handleAutoUpload("upload_profile",        pfInput, pfLabel, metaPF);
  handleAutoUpload("upload_style_guide",    sgInput, sgLabel, metaSG);

 // Submit: save company info and upload any selected-but-not-uploaded files
form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const companyData = {
    name: companyName?.value?.trim() || "",
    mission: companyMission?.value?.trim() || "",
    targetAudience: targetAudience?.value || ""
  };
  
  if (!companyData.name || !companyData.mission || !companyData.targetAudience) {
    showBeautifulAlert("Please fill in all required fields", "error");
    return;
  }
  
  setLS("companyData", companyData);

  const pending = [];
  if (!getLS("upload_product_service") && psInput?.files?.length > 0) pending.push(["upload_product_service", psInput, psLabel, metaPS]);
  if (!getLS("upload_profile")        && pfInput?.files?.length > 0) pending.push(["upload_profile",        pfInput, pfLabel, metaPF]);
  if (!getLS("upload_style_guide")    && sgInput?.files?.length > 0) pending.push(["upload_style_guide",    sgInput, sgLabel, metaSG]);
// ... after processing pending uploads

// Save register.json locally, then show success alert and redirect
await saveRegistrationToFile(); // triggers a download prompt [11][10]
showBeautifulAlert(`Registration successfully saved for: ${companyData.name}`, "success", () => {
  window.location.href = "page3.html";
});


  // process sequentially to maintain single-flight behavior
  for (const [slot, inp, lab, meta] of pending) {
    if (isLocked()) { 
      showBeautifulAlert("Please wait for the current upload to finish.", "error"); 
      break; 
    }
    
    try {
      lockUploads();
      setLabelLoading(lab);
      disableAllInputs([psInput, pfInput, sgInput], [psLabel, pfLabel, sgLabel], "Uploading…");

      const files = inp.files;
      if (!files || files.length === 0) continue;
      const file = files[0];
      
      const res = await uploadPdf(file);
      setLS(slot, res);

      // Show metadata popup for each upload during submission
      // We'll use a promise to wait for the popup to be closed
      await new Promise(resolve => {
        showMetadataPopup(res, slot, () => {
          inp.disabled = true;
          inp.dataset.locked = "1";
          labelDone(lab, file.name);
          inp.value = "";
          resolve();
        });
      });

    } catch (err) {
      console.error("[submit-upload] failed", slot, err);
      showBeautifulAlert(`Upload failed: ${err?.message || err}`, "error");
      clearLabelLoading(lab, "Upload");
    } finally {
      unlockUploads();
      enableAllInputs([psInput, pfInput, sgInput], [psLabel, pfLabel, sgLabel]);
    }
  }

  // Show beautiful success alert and redirect only after it's closed
  showBeautifulAlert(`Registration successfully saved for: ${companyData.name}`, "success", () => {
    window.location.href = "page3.html";
  });
});
}

function initPage3() {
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
    if (!selected) { showBeautifulAlert("Please select a platform first"); return; }
    const platform = selected.textContent.trim().toLowerCase();
    localStorage.setItem("selectedPlatform", platform);
    if (platform === "email") window.location.href = "/Email/page5.html";
    else window.location.href = "/SocialMedia/page4.html";
  });
}

// Add spinner animation
const styleSpin = document.createElement("style");
styleSpin.textContent = `@keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }`;
document.head.appendChild(styleSpin);