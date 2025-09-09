// // javascript/app.js

// // Ensure API object is available (assuming api.js is loaded before app.js)
// // If not, you might need to import it or ensure it's globally accessible.
// // For this context, we assume API is globally available from api.js.
// document.addEventListener("DOMContentLoaded", () => {
//   const registrationForm = document.getElementById("registration-form");
//   if (registrationForm) {
//     registrationForm.addEventListener("submit", (e) => {
//       e.preventDefault(); // prevent default submit

//       // Collect form data
//       const companyData = {
//         companyName: document.getElementById("company-name").value,
//         companyMission: document.getElementById("company-mission").value,
//         targetAudience: document.getElementById("target-audience").value,
//         files: {
//           productService: document.getElementById("product-service-file").files[0]?.name || '',
//           profile: document.getElementById("profile-file").files[0]?.name || '',
//           styleGuide: document.getElementById("style-guide-file").files[0]?.name || ''
//         }
//       };

//       // Save to localStorage
//       localStorage.setItem("companyData", JSON.stringify(companyData));

//       // Popup confirmation
//       alert("✅ Data saved to local storage!");

//       // Redirect to page 4 (social content generator)
//       window.location.href = "page4.html"; // change to your actual next page
//     });
//   }
// });

// document.addEventListener("DOMContentLoaded", () => {
//   // -------------------------------
//   // Page 4: Social Content Generator (Keeping this part as is from old app.js)
//   // -------------------------------
//   const socialForm = document.getElementById("content-form");
//   if (socialForm) {
//     const platformInput = document.getElementById("platform");
//     const companyInput = document.getElementById("company-name");
//     const audienceInput = document.getElementById("audience-group");
//     const promptInput = document.getElementById("prompt");
//     const langInput = document.getElementById("target-language");

//     function saveSocialForm() {
//       localStorage.setItem(
//         "socialFormData",
//         JSON.stringify({
//           platform: platformInput?.value || "",
//           company: companyInput?.value || "",
//           audience: audienceInput?.value || "",
//           prompt: promptInput?.value || "",
//           language: langInput?.value || ""
//         })
//       );
//     }

//     function loadSocialForm() {
//       const saved = JSON.parse(localStorage.getItem("socialFormData"));
//       if (!saved) return;
//       if (platformInput) platformInput.value = saved.platform || "";
//       if (companyInput) companyInput.value = saved.company || "";
//       if (audienceInput) audienceInput.value = saved.audience || "";
//       if (promptInput) promptInput.value = saved.prompt || "";
//       if (langInput) langInput.value = saved.language || "";
//     }

//     [platformInput, companyInput, audienceInput, promptInput, langInput].forEach(
//       (input) => input && input.addEventListener("input", saveSocialForm)
//     );

//     loadSocialForm();

//     socialForm.addEventListener("submit", async (e) => {
//       e.preventDefault();

//       const btn = document.getElementById("generate-btn");
//       btn.disabled = true;
//       btn.textContent = "Generating...";

//       try {
//         // Note: The old app.js social content generation directly alerts generatedText.
//         // The api.js for social content returns HTML.
//         // This part might need adjustment depending on expected output for social.
//         // For now, keeping it as per old app.js.
//         const response = await API.generateSocialContent({
//           platform: platformInput?.value,
//           company: companyInput?.value,
//           audience: audienceInput?.value,
//           prompt: promptInput?.value,
//           language: langInput?.value
//         });
//         // If API.generateSocialContent returns HTML, this alert might show [object HTMLDivElement]
//         // You might want to update a preview panel instead, similar to email.
//         alert("Social content generated. Check console for response if not displayed.");
//         console.log("Social Content Response:", response); // Log the HTML response
//       } catch (err) {
//         alert("❌ Failed to generate social content");
//         console.error("Social Content Error:", err);
//       } finally {
//         btn.disabled = false;
//         btn.textContent = "Generate Content";
//       }
//     });
//   }

//   // -------------------------------
//   // Page 5: Email Studio (Adapted for new Email_UI.html)
//   // -------------------------------
//   // Check for an element unique to the email UI to initialize
//   if (document.getElementById("email-form")) {
//     initEmailStudio();
//   }
// });

// // ----------------------------------
// // Email studio logic (Adapted for new Email_UI.html)
// // ----------------------------------
// function initEmailStudio() {
//   const form = document.getElementById("email-form"); // Use the ID of the form
//   const generateBtn = document.getElementById("generate-btn"); // The button to trigger generation
//   const previewArea = document.getElementById("email-preview"); // The div to show the preview
//   const emailResultsDiv = document.getElementById("email-results"); // The div to show results (initially hidden)

//   // Inputs - Map to the IDs in Email_UI.html
//   const userPromptInput = document.getElementById("user-prompt");
//   const targetLanguageInput = document.getElementById("target-language");
//   const campaignGoalInput = document.getElementById("campaign-goal"); // First campaign goal
//   const emailTypeInput = document.getElementById("email-type");
//   const toneStyleInput = document.getElementById("tone-style"); // New input in Email_UI.html
//   const emailGoalInput = document.getElementById("email-goal");
//   const senderNameInput = document.getElementById("sender-name");
//   const senderTitleInput = document.getElementById("sender-title");
//   const senderEmailInput = document.getElementById("sender-email");
//   const companyNameInput = document.getElementById("company-name");
//   const companyCampaignGoalInput = document.getElementById("company-campaign-goal"); // Second campaign goal

//   // No radio buttons for sender info in new UI, so remove that logic
//   // const useSavedRadio = document.getElementById("use-saved");
//   // const enterNewRadio = document.getElementById("enter-new");
//   // const senderInfoFields = document.getElementById("sender-info-fields");

//   // Save & load form data (adapted for new input IDs)
//   function saveFormData() {
//     localStorage.setItem(
//       "emailFormData",
//       JSON.stringify({
//         userPrompt: userPromptInput?.value || "",
//         targetLanguage: targetLanguageInput?.value || "",
//         campaignGoal: campaignGoalInput?.value || "",
//         emailType: emailTypeInput?.value || "",
//         toneStyle: toneStyleInput?.value || "", // Save new tone style
//         emailGoal: emailGoalInput?.value || "",
//         senderName: senderNameInput?.value || "",
//         senderTitle: senderTitleInput?.value || "",
//         senderEmail: senderEmailInput?.value || "",
//         companyName: companyNameInput?.value || "",
//         companyCampaignGoal: companyCampaignGoalInput?.value || ""
//       })
//     );
//   }

//   function loadFormData() {
//     const saved = JSON.parse(localStorage.getItem("emailFormData"));
//     if (!saved) return;
//     if (userPromptInput) userPromptInput.value = saved.userPrompt || "";
//     if (targetLanguageInput) targetLanguageInput.value = saved.targetLanguage || "";
//     if (campaignGoalInput) campaignGoalInput.value = saved.campaignGoal || "";
//     if (emailTypeInput) emailTypeInput.value = saved.emailType || "";
//     if (toneStyleInput) toneStyleInput.value = saved.toneStyle || ""; // Load new tone style
//     if (emailGoalInput) emailGoalInput.value = saved.emailGoal || "";
//     if (senderNameInput) senderNameInput.value = saved.senderName || "";
//     if (senderTitleInput) senderTitleInput.value = saved.senderTitle || "";
//     if (senderEmailInput) senderEmailInput.value = saved.senderEmail || "";
//     if (companyNameInput) companyNameInput.value = saved.companyName || "";
//     if (companyCampaignGoalInput) companyCampaignGoalInput.value = saved.companyCampaignGoal || "";
//   }

//   // Attach event listeners for saving data
//   [
//     userPromptInput,
//     targetLanguageInput,
//     campaignGoalInput,
//     emailTypeInput,
//     toneStyleInput, // Add new input
//     emailGoalInput,
//     senderNameInput,
//     senderTitleInput,
//     senderEmailInput,
//     companyNameInput,
//     companyCampaignGoalInput
//   ].forEach((input) => input && input.addEventListener("input", saveFormData));

//   loadFormData();

//   // Tab switching logic (removed as new UI doesn't have explicit tabs for preview/code)
//   // The new UI has a single preview area that is initially hidden.
//   // We will just make it visible and populate it.

//   function updatePreviewFromResponse(response) {
//     console.log("[DEBUG] Full email preview response:", response);

//     if (!previewArea) return;

//     // Ensure the preview area is visible
//     emailResultsDiv.style.display = "block"; // Show the container for results
//     previewArea.style.display = "block"; // Show the preview content itself

//     const header = response.header || {};
//     const draft = response.draft || {};
//     const signature = response.signature || {};

//     previewArea.innerHTML = `
//       <h3>${header.subject || header.subject_line || "(No subject)"}</h3>
//       <p style="color:#6b7785">${header.preheader || ""}</p>
//       <div style="margin-top:12px;">
//         <p>${draft.greeting || ""}</p>
//         <p>${draft.opening || ""}</p>
//         <p>${draft.main_content || ""}</p>
//         <p><strong>${draft.call_to_action || ""}</strong></p>
//         <p>${signature.closing || ""}<br>
//         ${signature.sender_name || ""}<br>
//         ${signature.sender_title || ""}<br>
//         ${signature.company || ""}</p>
//       </div>
//     `;
//   }


//   if (form && generateBtn) {
//     // Prevent form auto-submit
//     form.addEventListener("submit", (e) => e.preventDefault());

//     generateBtn.addEventListener("click", async () => {
//       // Collect raw values from form (using new input IDs)
//       const raw = {
//         userPrompt: userPromptInput.value.trim(),
//         targetLanguage: targetLanguageInput.value, // No trim for select
//         campaignGoal: campaignGoalInput.value.trim(),
//         emailType: emailTypeInput.value.trim(),
//         emailGoal: emailGoalInput.value.trim(),
//         senderName: senderNameInput.value.trim(),
//         senderTitle: senderTitleInput.value.trim(),
//         senderEmail: senderEmailInput.value.trim(),
//         companyName: companyNameInput.value.trim(),
//         // Use the second campaign goal for user_content if it's different,
//         // otherwise, use the main campaignGoal.
//         // Assuming companyCampaignGoalInput is the one for user_content.
//         companyCampaignGoal: companyCampaignGoalInput.value.trim()
//       };

//       // Basic validation
//       if (!raw.userPrompt || !raw.companyName || !raw.campaignGoal) {
//         alert("Please fill in all required fields (User Prompt, Company Name, Campaign Goal).");
//         return;
//       }

//       // Map frontend → backend schema (using languageMap from api.js)
//       const payload = {
//         segment_id: 0, // Default value
//         user_prompt: raw.userPrompt,
//         target_language: languageMap[raw.targetLanguage] || "english", // Use languageMap
//         campaign_goal: raw.campaignGoal,
//         email_type: raw.emailType || "promo", // Default if empty
//         email_goal: raw.emailGoal || "awareness", // Default if empty
//         sender_info: [
//           {
//             name: raw.senderName,
//             title: raw.senderTitle || "Marketing Manager", // Default if empty
//             email: raw.senderEmail
//           }
//         ],
//         user_content: {
//           company_name: raw.companyName,
//           campaign_goal: raw.companyCampaignGoal || raw.campaignGoal // Use company-specific goal if provided, else main goal
//         }
//       };

//       console.log("[API] Final Email Payload:", payload);

//       generateBtn.disabled = true;
//       generateBtn.textContent = "Generating...";
//       previewArea.innerHTML = "Generating email content..."; // Clear and show loading

//       try {
//         // Call API to get preview HTML
//         const previewHtml = await API.previewEmail(payload);
//         updatePreviewFromResponse(previewHtml); // Update the preview area with the response
//       } catch (err) {
//         console.error("[API] Error generating email content", err);
//         alert("❌ Failed to generate email content. Check console for details.");
//         previewArea.innerHTML = "<p style='color: red;'>Failed to generate email content.</p>";
//       } finally {
//         generateBtn.disabled = false;
//         generateBtn.textContent = "Generate Email";
//       }
//     });
//   }
// }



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
      const file = input.files[0];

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
      productService: productServiceFile.files[0] ? productServiceFile.files[0].name : null,
      profile: profileFile.files[0] ? profileFile.files[0].name : null,
      brandStyleGuide: styleGuideFile.files[0] ? styleGuideFile.files[0].name : null,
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
            await API.request("/generate_content/review", { draft_id: draftId, approved: false, feedback });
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


// page5.html
// app.js
// page5.html
// app.js
document.addEventListener("DOMContentLoaded", () => {
  // -------------------------------
  // Grab references to inputs
  // -------------------------------
  const promptInput = document.getElementById("prompt");
  const companyNameInput = document.getElementById("company-name");
  const campaignGoalInput = document.getElementById("campaign-goal");
  const productCampaignInput = document.getElementById("product-campaign");
  const audienceGroupSelect = document.getElementById("audience-group");
  const emailTypeInput = document.getElementById("email-type");
  const senderInfoToggle = document.querySelectorAll("input[name='sender-info-option']");
  const senderInfoFields = document.getElementById("sender-info-fields");
  const senderNameInput = document.getElementById("sender-name");
  const senderEmailInput = document.getElementById("sender-email");

  const generateBtn = document.getElementById("generate-btn");
  const previewPanel = document.getElementById("preview-panel");
  const codePanel = document.getElementById("code-panel");

  const tabPreview = document.getElementById("tab-preview");
  const tabCode = document.getElementById("tab-code");

  // -------------------------------
  // Toggle sender info fields
  // -------------------------------
  senderInfoToggle.forEach(radio => {
    radio.addEventListener("change", () => {
      if (radio.value === "new" && radio.checked) {
        senderInfoFields.style.display = "block";
        senderNameInput.disabled = false;
        senderEmailInput.disabled = false;
      } else {
        senderInfoFields.style.display = "none";
        senderNameInput.value = "";
        senderEmailInput.value = "";
        senderNameInput.disabled = true;
        senderEmailInput.disabled = true;
      }
    });
  });

  if (!document.querySelector('input[name="sender-info-option"][value="new"]').checked) {
    senderNameInput.disabled = true;
    senderEmailInput.disabled = true;
    senderInfoFields.style.display = "none";
  }

  // -------------------------------
  // Tab toggling: Preview / Code
  // -------------------------------
  tabPreview.addEventListener("click", () => {
    tabPreview.classList.add("active");
    tabCode.classList.remove("active");
    previewPanel.hidden = false;
    codePanel.hidden = true;
  });

  tabCode.addEventListener("click", () => {
    tabCode.classList.add("active");
    tabPreview.classList.remove("active");
    previewPanel.hidden = true;
    codePanel.hidden = false;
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
  // Spinner styles
  // -------------------------------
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
  // Show / Hide Loading Spinner
  // -------------------------------
  function showLoading(message = "Generating email...") {
    previewPanel.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px; padding:20px;">
        <div class="spinner-neon"></div>
        <span style="color:#0ff; font-weight:600;">${message}</span>
      </div>
    `;
    codePanel.textContent = "// Loading...";
    tabPreview.click();
  }

  function hideLoading(message = "") {
    if (message) {
      previewPanel.innerHTML = `<p>${message}</p>`;
      codePanel.textContent = message;
    } else {
      // leave content untouched if not passed
    }
  }

  // -------------------------------
  // Generate Email Flow
  // -------------------------------
  async function generateEmailContent() {
    const emailData = {
      prompt: promptInput.value.trim(),
      company_name: companyNameInput.value.trim(),
      campaign_goal: campaignGoalInput.value.trim(),
      product_campaign: productCampaignInput.value.trim(),
      audience_group: audienceGroupSelect.value,
      email_type: emailTypeInput.value.trim(),
      sender_name: senderNameInput.value.trim(),
      sender_email: senderEmailInput.value.trim(),
      use_saved_sender: document.getElementById("use-saved")?.checked || false
    };

    // Validation
    if (!emailData.prompt || !emailData.company_name || !emailData.campaign_goal || !emailData.product_campaign || !emailData.audience_group) {
      alert("Please fill in all required fields.");
      return;
    }
    if (!emailData.use_saved_sender && (!emailData.sender_name || !emailData.sender_email)) {
      alert("Please provide sender details.");
      return;
    }

    try {
      showLoading("Generating draft...");

      // -------------------------------
      // Step 1: Call run-graph API
      // -------------------------------
      const runGraphRes = await API.generateEmailContent(emailData);
      console.log("[API] run-graph response:", runGraphRes);

      // Check if generation succeeded
      if (!runGraphRes.success) {
        hideLoading("❌ Email generation failed.");
        console.error("❌ Email generation failed:", runGraphRes.error);
        alert("Email generation failed: " + runGraphRes.error);
        return; // Stop here
      }

      const draftId = runGraphRes.draft_id;

      showLoading("Rendering draft for review...");

      // -------------------------------
      // Step 2: Render before human review
      // -------------------------------
      const beforeReviewRes = await API.request(
        "/generate_email_content/render-email-before-human-review",
        { draft_id: draftId },
        true
      );

      previewPanel.innerHTML = beforeReviewRes || "<p>No preview available</p>";
      codePanel.textContent = beforeReviewRes || "No code available";
      tabPreview.click();

      hideLoading(); // ✅ stop spinner once content appears

      // -------------------------------
      // Step 3: Show human feedback
      // -------------------------------
      humanFeedback.style.display = "block";
      humanFeedback.innerHTML = `
        <p>Do you approve this draft?</p>
        <button id="approve-btn">✅ Approve & Send</button>
        <button id="revise-btn">✏️ Revise (Give Feedback)</button>
      `;

      // Approve flow
      document.getElementById("approve-btn").addEventListener("click", async () => {
        try {
          await API.request("/generate_email_content/review", { draft_id: draftId, approved: true });
          const afterReview = await fetch(`${API_BASE_URL}/generate_email_content/render-email-after-human-review`);
          const finalHtml = await afterReview.text();
          previewPanel.innerHTML = finalHtml;
          alert("✅ Email sent successfully via backend + AWS SES!");
        } catch (err) {
          console.error("[API] Approval error", err);
          alert("❌ Failed to approve draft.");
        } finally {
          hideLoading();
          humanFeedback.style.display = "none";
        }
      });

      // Revise flow
      document.getElementById("revise-btn").addEventListener("click", async () => {
        const feedback = prompt("Please enter your feedback to improve the draft:");
        if (feedback) {
          try {
            showLoading("Regenerating draft...");
            await API.request("/generate_email_content/review", { draft_id: draftId, approved: false, feedback });
            setTimeout(() => generateEmailContent(), 800);
          } catch (err) {
            console.error("[API] Feedback error", err);
            alert("❌ Failed to submit feedback.");
            hideLoading("❌ Feedback submission failed.");
          }
        }
      });
    } catch (err) {
      hideLoading("❌ Failed to generate content.");
      console.error("[API] Error in generate flow", err);
      alert("❌ Failed to generate email content");
    }
  }

  // -------------------------------
  // Generate button click
  // -------------------------------
  generateBtn.addEventListener("click", () => {
    generateEmailContent();
  });
});
