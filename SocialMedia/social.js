// // javascript/social.js

// Ensure API object is available (assuming api.js is loaded before this file)
document.addEventListener("DOMContentLoaded", () => {
    const registrationForm = document.getElementById("registration-form");
    if (registrationForm) {
      registrationForm.addEventListener("submit", (e) => {
        e.preventDefault(); // prevent default submit
  
        // Collect form data
        const companyData = {
          companyName: document.getElementById("company-name").value,
          companyMission: document.getElementById("company-mission").value,
          targetAudience: document.getElementById("target-audience").value,
          files: {
            productService: document.getElementById("product-service-file").files?.name || '',
            profile: document.getElementById("profile-file").files?.name || '',
            styleGuide: document.getElementById("style-guide-file").files?.name || ''
          }
        };
  
        // Save to localStorage
        localStorage.setItem("companyData", JSON.stringify(companyData));
  
        // Popup confirmation
        alert("✅ Data saved to local storage!");
  
        // Redirect to page 4 (social content generator)
        window.location.href = "page4.html"; // change to your actual next page
      });
    }
  });
  
  document.addEventListener("DOMContentLoaded", () => {
    // -------------------------------
    // Page 4: Social Content Generator (Keeping this part as is from old app.js)
    // -------------------------------
    const socialForm = document.getElementById("content-form");
    if (socialForm) {
      const platformInput = document.getElementById("platform");
      const companyInput = document.getElementById("company-name");
      const audienceInput = document.getElementById("audience-group");
      const promptInput = document.getElementById("prompt");
      const langInput = document.getElementById("target-language");
  
      function saveSocialForm() {
        localStorage.setItem(
          "socialFormData",
          JSON.stringify({
            platform: platformInput?.value || "",
            company: companyInput?.value || "",
            audience: audienceInput?.value || "",
            prompt: promptInput?.value || "",
            language: langInput?.value || ""
          })
        );
      }
  
      function loadSocialForm() {
        const saved = JSON.parse(localStorage.getItem("socialFormData"));
        if (!saved) return;
        if (platformInput) platformInput.value = saved.platform || "";
        if (companyInput) companyInput.value = saved.company || "";
        if (audienceInput) audienceInput.value = saved.audience || "";
        if (promptInput) promptInput.value = saved.prompt || "";
        if (langInput) langInput.value = saved.language || "";
      }
  
      [platformInput, companyInput, audienceInput, promptInput, langInput].forEach(
        (input) => input && input.addEventListener("input", saveSocialForm)
      );
  
      loadSocialForm();
  
      socialForm.addEventListener("submit", async (e) => {
        e.preventDefault();
  
        const btn = document.getElementById("generate-btn");
        btn.disabled = true;
        btn.textContent = "Generating...";
  
        try {
          // Note: The old app.js social content generation directly alerts generatedText.
          // The api.js for social content returns HTML.
          // This part might need adjustment depending on expected output for social.
          // For now, keeping it as per old app.js.
          const response = await API.generateSocialContent({
            platform: platformInput?.value,
            company: companyInput?.value,
            audience: audienceInput?.value,
            prompt: promptInput?.value,
            language: langInput?.value
          });
          // If API.generateSocialContent returns HTML, this alert might show [object HTMLDivElement]
          // You might want to update a preview panel instead, similar to email.
          alert("Social content generated. Check console for response if not displayed.");
          console.log("Social Content Response:", response); // Log the HTML response
        } catch (err) {
          alert("❌ Failed to generate social content");
          console.error("Social Content Error:", err);
        } finally {
          btn.disabled = false;
          btn.textContent = "Generate Content";
        }
      });
    }
  
    // -------------------------------
    // Page 5: Email Studio (Adapted for new Email_UI.html)
    // -------------------------------
    // Intentionally NO email init here; email is in email.js
  });
  
  // page2.html
  // app.js
  
  // Wait until the DOM is fully loaded
  document.addEventListener("DOMContentLoaded", () => {
  
    // -------------------------------
    // Grab references to form elements
    // -------------------------------
    const form = document.getElementById("registration-form");
    const companyName = document.getElementById("company-name");
    const companyMission = document.getElementById("company-mission");
    const targetAudience = document.getElementById("target-audience");
  
    const productServiceFile = document.getElementById("product-service-file");
    const profileFile = document.getElementById("profile-file");
    const styleGuideFile = document.getElementById("style-guide-file");
  
    const productServiceFilename = document.getElementById("product-service-filename");
    const profileFilename = document.getElementById("profile-filename");
    const styleGuideFilename = document.getElementById("style-guide-filename");
  
    const submitBtn = document.getElementById("submit-btn");
  
    // -------------------------------
    // Handle file input selection
    // -------------------------------
    function handleFile(input, filenameDiv) {
      if (input.files && input.files.length > 0) {
        const file = input.files;
  
        // Only allow PDF files
        if (file.type !== "application/pdf") {
          alert("Please select a PDF file");
          input.value = ""; // reset input
          return;
        }
  
        // Show selected filename
        filenameDiv.textContent = file.name;
        filenameDiv.style.display = "block";
  
        // Show checkmark icon
        const checkIcon = input.previousElementSibling.querySelector(".check-icon");
        if (checkIcon) checkIcon.style.display = "block";
      }
    }
  
    // Attach change events for all file inputs
    productServiceFile.addEventListener("change", () => handleFile(productServiceFile, productServiceFilename));
    profileFile.addEventListener("change", () => handleFile(profileFile, profileFilename));
    styleGuideFile.addEventListener("change", () => handleFile(styleGuideFile, styleGuideFilename));
  
    // -------------------------------
    // Submit form and save to localStorage
    // -------------------------------
    form.addEventListener("submit", (e) => {
      e.preventDefault();
  
      const companyData = {
        name: companyName.value.trim(),
        mission: companyMission.value.trim(),
        targetAudience: targetAudience.value,
        productService: productServiceFile.files ? productServiceFile.files.name : null,
        profile: profileFile.files ? profileFile.files.name : null,
        brandStyleGuide: styleGuideFile.files ? styleGuideFile.files.name : null,
      };
  
      // Validation
      if (!companyData.name || !companyData.mission || !companyData.targetAudience) {
        alert("Please fill in all required fields");
        return;
      }
  
      // Save data locally
      localStorage.setItem("companyData", JSON.stringify(companyData));
  
      // Disable submit button and show processing
      submitBtn.disabled = true;
      submitBtn.textContent = "Processing...";
  
      // Simulate processing, then redirect
      setTimeout(() => {
        alert(`✅ Registration successful for: ${companyData.name}`);
        window.location.href = "page3.html"; // Navigate to next page
      }, 1200);
    });
  
    // -------------------------------
    // Allow clicking the label to open file selector
    // -------------------------------
    document.querySelectorAll(".upload-label").forEach((label) => {
      label.addEventListener("click", function () {
        const inputId = this.getAttribute("for");
        if (inputId) document.getElementById(inputId).click();
      });
    });
  });
  
  // page3.html
  
  // app.js
  
  // Wait until the DOM is fully loaded
  document.addEventListener("DOMContentLoaded", () => {
  
    // -------------------------------
    // Platform selection (click highlight)
    // -------------------------------
    const items = document.querySelectorAll(".item");
    items.forEach(item => {
      item.addEventListener("click", () => {
        // Remove 'selected' from all items
        items.forEach(i => i.classList.remove("selected"));
        // Add 'selected' to the clicked item
        item.classList.add("selected");
      });
    });
  
    // -------------------------------
    // Handle CTA button click
    // -------------------------------
    const ctaButton = document.querySelector(".cta");
    if (ctaButton) {
      ctaButton.addEventListener("click", function (e) {
        e.preventDefault();
  
        const selectedItem = document.querySelector(".item.selected .label");
        if (!selectedItem) {
          alert("Please select a platform first");
          return;
        }
  
        // Normalize string: lowercase + trim spaces
        const platform = selectedItem.textContent.trim().toLowerCase();
  
        // Store selected platform in localStorage
        localStorage.setItem("selectedPlatform", platform);
  
        // Debug info (optional)
        console.log("Selected platform:", `"${platform}"`);
  
        // Redirect based on platform
        if (platform === "email") {
          window.location.href = "page5.html";
        } else {
          window.location.href = "page4.html";
        }
      });
    }
  });
  
  // page4.html
  document.addEventListener("DOMContentLoaded", () => {
    // -------------------------------
    // Grab references to inputs & UI elements
    // -------------------------------
    const platformInput = document.getElementById("platform");
    const companyNameInput = document.getElementById("company-name");
    const audienceGroupInput = document.getElementById("audience-group");
    const promptInput = document.getElementById("prompt");
    const targetLanguageSelect = document.getElementById("target-language");
    const contentForm = document.getElementById("content-form");
    const previewPanel = document.getElementById("preview-panel");
    const codePanel = document.getElementById("code-panel");
    const heading = document.querySelector("h2");
  
    const tabButtons = document.querySelectorAll(".tab");
  
    // -------------------------------
    // Populate readonly fields from localStorage
    // -------------------------------
    const companyData = JSON.parse(localStorage.getItem("companyData"));
    const selectedPlatform = localStorage.getItem("selectedPlatform");
  
    if (companyData) {
      companyNameInput.value = companyData.name || "";
      audienceGroupInput.value = companyData.targetAudience || "";
    }
  
    if (selectedPlatform) {
      const formattedPlatform = selectedPlatform.charAt(0).toUpperCase() + selectedPlatform.slice(1);
      platformInput.value = formattedPlatform;
      if (heading) heading.textContent = `${formattedPlatform} Content Studio`;
    } else {
      if (heading) heading.textContent = "Social Content Studio";
    }
  
    // -------------------------------
    // Tab switching logic
    // -------------------------------
    tabButtons.forEach(tab => {
      tab.addEventListener("click", () => {
        tabButtons.forEach(t => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
  
        previewPanel.hidden = tab.id !== "tab-preview";
        codePanel.hidden = tab.id !== "tab-code";
      });
    });
  
    // -------------------------------
    // Human feedback container
    // -------------------------------
    const humanFeedback = document.createElement("div");
    humanFeedback.id = "human-feedback";
    humanFeedback.style.display = "none";
    humanFeedback.style.marginTop = "20px";
    previewPanel.parentNode.appendChild(humanFeedback);
  
    // -------------------------------
    // Loading spinner helper with neon glow
    // -------------------------------
    function showLoading(message = "Loading...") {
      previewPanel.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; padding:20px;">
          <div class="spinner-neon"></div>
          <span style="color:#0ff; font-weight:600;">${message}</span>
        </div>
      `;
      codePanel.textContent = "// Loading...";
      tabButtons.forEach(b => b.classList.remove("active"));
      const previewTab = document.getElementById("tab-preview");
      previewTab.classList.add("active");
      previewTab.setAttribute("aria-selected", "true");
      previewPanel.hidden = false;
      codePanel.hidden = true;
    }
  
    // Spinner styles
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes spin { 0% { transform: rotate(0deg);} 100% { transform: rotate(360deg);} }
      @keyframes pulse { 
        0% { box-shadow: 0 0 5px #0ff, 0 0 10px #0ff50; }
        50% { box-shadow: 0 0 15px #0ff, 0 0 25px #0ff80; }
        100% { box-shadow: 0 0 5px #0ff, 0 0 10px #0ff50; }
      }
      .spinner-neon {
        width: 24px; height: 24px;
        border: 3px solid #0ff;
        border-top-color: transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite, pulse 1.5s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  
    // -------------------------------
    // Generate Social Media Content
    // -------------------------------
    async function generateContent() {
      const platform = platformInput.value.trim();
      const companyName = companyNameInput.value.trim();
      const audienceGroup = audienceGroupInput.value.trim();
      const prompt = promptInput.value.trim();
      const targetLanguage = targetLanguageSelect.value;
  
      if (!prompt || !companyName || !audienceGroup || !targetLanguage) {
        alert("Please fill all required fields and select a target language.");
        return;
      }
  
      try {
        showLoading("Generating content...");
  
        const runGraphRes = await API.generateSocialContent({
          platform,
          companyName,
          audienceAge: audienceGroup,
          prompt,
          targetLanguage,
          productName: "Default Product"
        });
  
        console.log("[API] run-graph response:", runGraphRes);
  
        if (typeof runGraphRes === "string") {
          previewPanel.innerHTML = runGraphRes;
          codePanel.textContent = runGraphRes;
          document.getElementById("tab-preview").click();
          return;
        }
  
        if (!runGraphRes.success) {
          console.error("❌ Generation failed:", runGraphRes.error);
          alert("Content generation failed: " + runGraphRes.error);
          previewPanel.innerHTML = "<p>❌ Generation failed</p>";
          codePanel.textContent = "";
          return;
        }
  
        const draftId = runGraphRes.draft_id;
  
        showLoading("Rendering draft for human review...");
        const beforeReviewRes = await API.request(
          `/generate_content/render-${selectedPlatform.toLowerCase()}-before-human-review`,
          { draft_id: draftId },
          true
        );
  
        previewPanel.innerHTML = beforeReviewRes || "<p>No preview available</p>";
        codePanel.textContent = beforeReviewRes || "No code available";
        document.getElementById("tab-preview").click();
  
        // Human feedback buttons
        humanFeedback.style.display = "block";
        humanFeedback.innerHTML = `
          <p>Do you approve this draft?</p>
          <button id="approve-btn">✅ Approve & Post</button>
          <button id="revise-btn">✏️ Revise (Give Feedback)</button>
        `;
  
        // ✅ Attach listeners AFTER buttons exist
        document.getElementById("approve-btn").addEventListener("click", async () => {
          try {
            await API.request("/generate_content/review", { draft_id: draftId, approved: true });
            alert("✅ Approved and posted!");
          } catch (err) {
            console.error("[API] Approval error", err);
            alert("❌ Failed to approve draft.");
          }
        });
  
        document.getElementById("revise-btn").addEventListener("click", async () => {
          const feedback = prompt("Please enter your feedback to improve the draft:");
          if (feedback) {
            try {
              showLoading("Regenerating draft with feedback...");
              await API.request("/generate_content/", { draft_id: draftId, approved: false, feedback });
              setTimeout(() => generateContent(), 800);
            } catch (err) {
              console.error("[API] Feedback error", err);
              alert("❌ Failed to submit feedback.");
            }
          }
        });
  
      } catch (err) {
        console.error("[API] Error in generate flow", err);
        alert("❌ Failed to generate content.");
        previewPanel.innerHTML = "<p>❌ Error occurred</p>";
        codePanel.textContent = "";
      }
    }
  
    // -------------------------------
    // Form submission
    // -------------------------------
    contentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      generateContent();
    });
  });
  