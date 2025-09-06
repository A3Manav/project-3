// javascript/app.js

// Ensure API object is available (assuming api.js is loaded before app.js)
// If not, you might need to import it or ensure it's globally accessible.
// For this context, we assume API is globally available from api.js.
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
          productService: document.getElementById("product-service-file").files[0]?.name || '',
          profile: document.getElementById("profile-file").files[0]?.name || '',
          styleGuide: document.getElementById("style-guide-file").files[0]?.name || ''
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
  // Check for an element unique to the email UI to initialize
  if (document.getElementById("email-form")) {
    initEmailStudio();
  }
});

// ----------------------------------
// Email studio logic (Adapted for new Email_UI.html)
// ----------------------------------
function initEmailStudio() {
  const form = document.getElementById("email-form"); // Use the ID of the form
  const generateBtn = document.getElementById("generate-btn"); // The button to trigger generation
  const previewArea = document.getElementById("email-preview"); // The div to show the preview
  const emailResultsDiv = document.getElementById("email-results"); // The div to show results (initially hidden)

  // Inputs - Map to the IDs in Email_UI.html
  const userPromptInput = document.getElementById("user-prompt");
  const targetLanguageInput = document.getElementById("target-language");
  const campaignGoalInput = document.getElementById("campaign-goal"); // First campaign goal
  const emailTypeInput = document.getElementById("email-type");
  const toneStyleInput = document.getElementById("tone-style"); // New input in Email_UI.html
  const emailGoalInput = document.getElementById("email-goal");
  const senderNameInput = document.getElementById("sender-name");
  const senderTitleInput = document.getElementById("sender-title");
  const senderEmailInput = document.getElementById("sender-email");
  const companyNameInput = document.getElementById("company-name");
  const companyCampaignGoalInput = document.getElementById("company-campaign-goal"); // Second campaign goal

  // No radio buttons for sender info in new UI, so remove that logic
  // const useSavedRadio = document.getElementById("use-saved");
  // const enterNewRadio = document.getElementById("enter-new");
  // const senderInfoFields = document.getElementById("sender-info-fields");

  // Save & load form data (adapted for new input IDs)
  function saveFormData() {
    localStorage.setItem(
      "emailFormData",
      JSON.stringify({
        userPrompt: userPromptInput?.value || "",
        targetLanguage: targetLanguageInput?.value || "",
        campaignGoal: campaignGoalInput?.value || "",
        emailType: emailTypeInput?.value || "",
        toneStyle: toneStyleInput?.value || "", // Save new tone style
        emailGoal: emailGoalInput?.value || "",
        senderName: senderNameInput?.value || "",
        senderTitle: senderTitleInput?.value || "",
        senderEmail: senderEmailInput?.value || "",
        companyName: companyNameInput?.value || "",
        companyCampaignGoal: companyCampaignGoalInput?.value || ""
      })
    );
  }

  function loadFormData() {
    const saved = JSON.parse(localStorage.getItem("emailFormData"));
    if (!saved) return;
    if (userPromptInput) userPromptInput.value = saved.userPrompt || "";
    if (targetLanguageInput) targetLanguageInput.value = saved.targetLanguage || "";
    if (campaignGoalInput) campaignGoalInput.value = saved.campaignGoal || "";
    if (emailTypeInput) emailTypeInput.value = saved.emailType || "";
    if (toneStyleInput) toneStyleInput.value = saved.toneStyle || ""; // Load new tone style
    if (emailGoalInput) emailGoalInput.value = saved.emailGoal || "";
    if (senderNameInput) senderNameInput.value = saved.senderName || "";
    if (senderTitleInput) senderTitleInput.value = saved.senderTitle || "";
    if (senderEmailInput) senderEmailInput.value = saved.senderEmail || "";
    if (companyNameInput) companyNameInput.value = saved.companyName || "";
    if (companyCampaignGoalInput) companyCampaignGoalInput.value = saved.companyCampaignGoal || "";
  }

  // Attach event listeners for saving data
  [
    userPromptInput,
    targetLanguageInput,
    campaignGoalInput,
    emailTypeInput,
    toneStyleInput, // Add new input
    emailGoalInput,
    senderNameInput,
    senderTitleInput,
    senderEmailInput,
    companyNameInput,
    companyCampaignGoalInput
  ].forEach((input) => input && input.addEventListener("input", saveFormData));

  loadFormData();

  // Tab switching logic (removed as new UI doesn't have explicit tabs for preview/code)
  // The new UI has a single preview area that is initially hidden.
  // We will just make it visible and populate it.

  function updatePreviewFromResponse(response) {
    console.log("[DEBUG] Full email preview response:", response);

    if (!previewArea) return;

    // Ensure the preview area is visible
    emailResultsDiv.style.display = "block"; // Show the container for results
    previewArea.style.display = "block"; // Show the preview content itself

    const header = response.header || {};
    const draft = response.draft || {};
    const signature = response.signature || {};

    previewArea.innerHTML = `
      <h3>${header.subject || header.subject_line || "(No subject)"}</h3>
      <p style="color:#6b7785">${header.preheader || ""}</p>
      <div style="margin-top:12px;">
        <p>${draft.greeting || ""}</p>
        <p>${draft.opening || ""}</p>
        <p>${draft.main_content || ""}</p>
        <p><strong>${draft.call_to_action || ""}</strong></p>
        <p>${signature.closing || ""}<br>
        ${signature.sender_name || ""}<br>
        ${signature.sender_title || ""}<br>
        ${signature.company || ""}</p>
      </div>
    `;
  }


  if (form && generateBtn) {
    // Prevent form auto-submit
    form.addEventListener("submit", (e) => e.preventDefault());

    generateBtn.addEventListener("click", async () => {
      // Collect raw values from form (using new input IDs)
      const raw = {
        userPrompt: userPromptInput.value.trim(),
        targetLanguage: targetLanguageInput.value, // No trim for select
        campaignGoal: campaignGoalInput.value.trim(),
        emailType: emailTypeInput.value.trim(),
        emailGoal: emailGoalInput.value.trim(),
        senderName: senderNameInput.value.trim(),
        senderTitle: senderTitleInput.value.trim(),
        senderEmail: senderEmailInput.value.trim(),
        companyName: companyNameInput.value.trim(),
        // Use the second campaign goal for user_content if it's different,
        // otherwise, use the main campaignGoal.
        // Assuming companyCampaignGoalInput is the one for user_content.
        companyCampaignGoal: companyCampaignGoalInput.value.trim()
      };

      // Basic validation
      if (!raw.userPrompt || !raw.companyName || !raw.campaignGoal) {
        alert("Please fill in all required fields (User Prompt, Company Name, Campaign Goal).");
        return;
      }

      // Map frontend → backend schema (using languageMap from api.js)
      const payload = {
        segment_id: 0, // Default value
        user_prompt: raw.userPrompt,
        target_language: languageMap[raw.targetLanguage] || "english", // Use languageMap
        campaign_goal: raw.campaignGoal,
        email_type: raw.emailType || "promo", // Default if empty
        email_goal: raw.emailGoal || "awareness", // Default if empty
        sender_info: [
          {
            name: raw.senderName,
            title: raw.senderTitle || "Marketing Manager", // Default if empty
            email: raw.senderEmail
          }
        ],
        user_content: {
          company_name: raw.companyName,
          campaign_goal: raw.companyCampaignGoal || raw.campaignGoal // Use company-specific goal if provided, else main goal
        }
      };

      console.log("[API] Final Email Payload:", payload);

      generateBtn.disabled = true;
      generateBtn.textContent = "Generating...";
      previewArea.innerHTML = "Generating email content..."; // Clear and show loading

      try {
        // Call API to get preview HTML
        const previewHtml = await API.previewEmail(payload);
        updatePreviewFromResponse(previewHtml); // Update the preview area with the response
      } catch (err) {
        console.error("[API] Error generating email content", err);
        alert("❌ Failed to generate email content. Check console for details.");
        previewArea.innerHTML = "<p style='color: red;'>Failed to generate email content.</p>";
      } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate Email";
      }
    });
  }
}