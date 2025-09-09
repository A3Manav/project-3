// // javascript/api.js

// /**
//  * API utility for content generation (social + email).
//  * Connects to the backend, with mock fallback if needed.
//  */

// const API_BASE_URL = 'http://127.0.0.1:8000'; // ✅ Replace with actual backend base URL

// // -------------------------------
// // Language mapping from codes to backend-recognized names
// // -------------------------------
// const languageMap = {
//   en: "english",
//   hi: "hindi",
//   es: "spanish",
//   zh: "chinese",
//   th: "thai",
//   fr: "french",
//   de: "german",
//   ja: "japanese",
//   ko: "korean",
//   pt: "portuguese",
//   ar: "arabic",
//   ru: "russian",
//   it: "italian",
//   tr: "turkish",
//   vi: "vietnamese",
//   id: "indonesian",
//   nl: "dutch",
//   bn: "bengali",
//   ur: "urdu",
//   sw: "swahili"
// };

// const API = {
//   /**
//    * 🔌 Real request wrapper (using fetch).
//    */
//   request: async (endpoint, payload, isHtml = false) => {
//     console.log(`[API] Request → ${endpoint}`, payload);

//     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(payload)
//     });

//     if (!response.ok) {
//       throw new Error(`Network error: ${response.status} ${response.statusText}`);
//     }

//     return isHtml ? response.text() : response.json();
//   },

//   /**
//    * 📨 Generate email content (JSON).
//    * Used in page5.html form.
//    */
//   generateEmailContent: async (data) => {
//     return API.request("/generate_email_content/run-graph", data);
//   },

//   /**
//    * 🖼️ Generate email preview (HTML).
//    */
//   previewEmail: async (data) => {
//     return API.request("/generate_email_content/preview", data, true);
//   },

//   /**
//    * 📱 Generate social media content (HTML) using RAG-compatible payload.
//    * Used in page4.html form.
//    */
//   generateSocialContent: async (data) => {
//     // 🛠️ Transform frontend values into RAG/LangGraph format
//     const payload = {
//       platform: [data.platform || "Instagram"],  // must be array
//       prompt: data.prompt,
//       language: { primary: data.targetLanguage }, // already mapped before
//       user_content: {
//         company_name: data.companyName || "Default Company",
//         product_name: data.productName || "Default Product",
//         audience_age: Number(data.audienceAge) || 25
//       }
//     };

//     console.log("[API] Social Content Payload:", payload);
//          console.log("Final Payload Sent to Backend:", payload);

//     return API.request("/generate_content/run-graph", payload, true); // returns HTML
//   },

//   /**
//    * 📂 Upload file for RAG ingestion.
//    */
//   uploadFileForRAG: async (file) => {
//     const formData = new FormData();
//     formData.append('file', file);

//     const response = await fetch(`${API_BASE_URL}/add-data/upload`, {
//       method: 'POST',
//       body: formData
//     });

//     if (!response.ok) {
//       throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
//     }

//     return response.json();
//   }

//   // --------------------------------------------
//   // 🛑 Mock fallback (commented but kept for testing without backend)
//   // --------------------------------------------
//   /*
//   request: async (endpoint, payload) => {
//     console.log(`[API MOCK] Request → ${endpoint}`, payload);
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         resolve({
//           success: true,
//           endpoint,
//           payload,
//           generatedText: `✨ Mocked content for ${endpoint} with prompt: "${payload.prompt}"`
//         });
//       }, 1200);
//     });
//   },
//   */
// };

// // --------------------------------------------
// // Hook for page4.html (Social Content Generator)
// // --------------------------------------------
// document.addEventListener("DOMContentLoaded", () => {
//   const socialForm = document.getElementById("content-form");
//   const previewPanel = document.getElementById("preview-panel");
//   if (socialForm) {
//     // Auto-fill values from localStorage
//     const savedCompany = JSON.parse(localStorage.getItem("companyData"));
//     const savedPlatform = localStorage.getItem("selectedPlatform");
//     if (savedPlatform) document.getElementById("platform").value = savedPlatform;
//     if (savedCompany) {
//       document.getElementById("company-name").value = savedCompany.name;
//       document.getElementById("audience-group").value = savedCompany.targetAudience;
//     }

//     socialForm.addEventListener("submit", async (e) => {
//       e.preventDefault();
//       const platform = document.getElementById("platform").value;
//       const companyName = document.getElementById("company-name").value;
//       const audienceGroup = document.getElementById("audience-group").value;
//       const prompt = document.getElementById("prompt").value;
//       const selectedLanguage = document.getElementById("target-language").value;
//       const btn = document.getElementById("generate-btn");

//       if (!prompt || !selectedLanguage) {
//         alert("Please fill in all required fields");
//         return;
//       }

//       // Map language code to backend-friendly name
//       const targetLanguage = languageMap[selectedLanguage] || "english";

//       btn.disabled = true;
//       btn.textContent = "Generating...";

//       try {
//         const response = await API.generateSocialContent({
//           platform,
//           companyName,
//           audienceAge: audienceGroup,   // added to match RAG schema
//           prompt,
//           targetLanguage,               // mapped
//           productName: "Default Product" // optional: replace if you have real input
//         });

//         if (previewPanel) {
//           previewPanel.innerHTML = response; // Show HTML content in panel
//         } else {
//           alert("✅ Content generated successfully!");
//         }
//       } catch (err) {
//         console.error("[API] Error generating social content", err);
//         alert("❌ Failed to generate content");
//       } finally {
//         btn.disabled = false;
//         btn.textContent = "Generate Content";
//       }
//     });
//   }
// });

// // --------------------------------------------
// // Hook for page5.html (Email Content Studio)
// // --------------------------------------------
// document.addEventListener("DOMContentLoaded", () => {
//   const emailForm = document.querySelector(".inputs form");
//   const generateBtn = document.getElementById("generate-email");
//   const previewPanel = document.getElementById("preview-panel");

//   if (emailForm && generateBtn) {
//     // Prevent form auto-submit
//     emailForm.addEventListener("submit", (e) => e.preventDefault());

//     generateBtn.addEventListener("click", async () => {
//       // Collect raw values from form
//       const raw = {
//         userPrompt: document.getElementById("prompt").value.trim(),
//         companyName: document.getElementById("company-name").value.trim(),
//         campaignGoal: document.getElementById("campaign-goal").value.trim(),
//         emailType: document.getElementById("email-type").value.trim(),
//         emailGoal: document.getElementById("email-goal") 
//           ? document.getElementById("email-goal").value.trim() 
//           : "awareness", // default fallback
//         senderName: document.getElementById("sender-name").value.trim(),
//         senderTitle: document.getElementById("sender-title") 
//           ? document.getElementById("sender-title").value.trim() 
//           : "Marketing Manager", // default
//         senderEmail: document.getElementById("sender-email").value.trim(),
//         targetLanguage: document.getElementById("target-language") 
//           ? document.getElementById("target-language").value 
//           : "en"
//       };

//       if (!raw.userPrompt || !raw.companyName || !raw.campaignGoal) {
//         alert("Please fill in all required fields.");
//         return;
//       }

//       // Map frontend → backend schema
//       const payload = {
//         segment_id: 0,
//         user_prompt: raw.userPrompt,
//         target_language: languageMap[raw.targetLanguage] || "english",
//         campaign_goal: raw.campaignGoal,
//         email_type: raw.emailType || "promo",
//         email_goal: raw.emailGoal,
//         sender_info: [
//           {
//             name: raw.senderName,
//             title: raw.senderTitle,
//             email: raw.senderEmail
//           }
//         ],
//         user_content: {
//           company_name: raw.companyName,
//           campaign_goal: raw.campaignGoal
//         }
//       };

//       console.log("[API] Final Email Payload:", payload);

//       generateBtn.disabled = true;
//       generateBtn.textContent = "Generating...";

//       try {
//         const response = await API.generateEmailContent(payload);
//         console.log("[API] Email content response:", response);

//         // If backend returns JSON text
//         if (response.generatedText) {
//           alert(response.generatedText);
//         }

//         // If backend also supports preview
//         /*
//         const previewHtml = await API.previewEmail(payload);
//         if (previewPanel) {
//           previewPanel.innerHTML = previewHtml;
//         }
//         */
//       } catch (err) {
//         console.error("[API] Error generating email content", err);
//         alert("❌ Failed to generate email content");
//       } finally {
//         generateBtn.disabled = false;
//         generateBtn.textContent = "Generate Email";
//       }
//     });
//   }
// });

// javascript/api.js

/**
 * ============================================
 * API Utility for AI Media & Email Content
 * --------------------------------------------
 * Provides frontend functions to interact with backend
 * for company registration, social content, and email content.
 * ============================================
 */

const API_BASE_URL = 'http://127.0.0.1:8000'; // Backend base URL

// -------------------------------
// Language mapping for backend
// -------------------------------
const languageMap = {
  en: "english",
  hi: "hindi",
  es: "spanish",
  zh: "chinese",
  th: "thai",
  fr: "french",
  de: "german",
  ja: "japanese",
  ko: "korean",
  pt: "portuguese",
  ar: "arabic",
  ru: "russian",
  it: "italian",
  tr: "turkish",
  vi: "vietnamese",
  id: "indonesian",
  nl: "dutch",
  bn: "bengali",
  ur: "urdu",
  sw: "swahili"
};

// -------------------------------
// General API Wrapper
// -------------------------------
const API = {
  /**
   * Generic POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} payload - Request body JSON
   * @param {boolean} isHtml - True if response is HTML, false for JSON
   * @returns {Promise<Object|string>} - Response
   */
  request: async (endpoint, payload = {}, isHtml = false) => {
    console.log(`[API] Request → ${endpoint}`, payload);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Network error: ${response.status} ${response.statusText}`);
    }

    return isHtml ? response.text() : response.json();
  },

  /**
   * Generic GET request (used for final render)
   * @param {string} endpoint - API endpoint
   * @returns {Promise<string>} - HTML response
   */
  get: async (endpoint) => {
    console.log(`[API] GET → ${endpoint}`);
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) {
      throw new Error(`Network error: ${response.status} ${response.statusText}`);
    }
    return response.text();
  },

  // ===============================
  // Page5: Email Content API Calls
  // ===============================

  /**
   * Generate email draft
   */
  generateEmailContent: async (data) => {
    return API.request("/generate_email_content/run-graph", data);
  },

  /**
   * Render email before human review
   */
  renderEmailBeforeReview: async (data) => {
    return API.request("/generate_email_content/render-email-before-human-review", data, true);
  },

  /**
   * Submit human review (approve or feedback)
   */
  reviewEmailDraft: async (data) => {
    return API.request("/generate_email_content/review", data);
  },

  /**
   * Render final email after approval
   */
  renderEmailAfterReview: async () => {
    return API.get("/generate_email_content/render-email-after-human-review");
  },

  // ===============================
  // Page4: Social Content API Call
  // ===============================

  generateSocialContent: async (data) => {
    const payload = {
      platform: [data.platform || "Instagram"], // must be array
      prompt: data.prompt,
      language: { primary: data.targetLanguage },
      user_content: {
        company_name: data.companyName || "Default Company",
        product_name: data.productName || "Default Product",
        audience_age: Number(data.audienceAge) || 25
      }
    };

    console.log("[API] Social Content Payload:", payload);

    return API.request("/generate_content/run-graph", payload, true);
  },

  // ===============================
  // Page2: File Upload for RAG
  // ===============================
  uploadFileForRAG: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/add-data/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }
};

// ===============================
// Page4: Social Content Form Hook
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  const socialForm = document.getElementById("content-form");
  const previewPanel = document.getElementById("preview-panel");

  if (!socialForm) return;

  // Restore saved values
  const savedCompany = JSON.parse(localStorage.getItem("companyData"));
  const savedPlatform = localStorage.getItem("selectedPlatform");
  if (savedPlatform) document.getElementById("platform").value = savedPlatform;
  if (savedCompany) {
    document.getElementById("company-name").value = savedCompany.name;
    document.getElementById("audience-group").value = savedCompany.targetAudience;
  }

  // Handle submit
  socialForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const platform = document.getElementById("platform").value;
    const companyName = document.getElementById("company-name").value;
    const audienceGroup = document.getElementById("audience-group").value;
    const prompt = document.getElementById("prompt").value;
    const selectedLanguage = document.getElementById("target-language").value;
    const btn = document.getElementById("generate-btn");

    if (!prompt || !selectedLanguage) {
      alert("Please fill in all required fields");
      return;
    }

    const targetLanguage = languageMap[selectedLanguage] || "english";

    btn.disabled = true;
    btn.textContent = "Generating...";

    try {
      const response = await API.generateSocialContent({
        platform,
        companyName,
        audienceAge: audienceGroup,
        prompt,
        targetLanguage,
        productName: "Default Product"
      });

      if (previewPanel) previewPanel.innerHTML = response;
      else alert("✅ Content generated successfully!");
    } catch (err) {
      console.error("[API] Error generating social content", err);
      alert("❌ Failed to generate content");
    } finally {
      btn.disabled = false;
      btn.textContent = "Generate Content";
    }
  });
});