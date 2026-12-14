console.log("Email writer Extension - Content Script Loaded");

function getEmailContent() {
  const selectors = [
    ".h7",
    ".a3s.aiL",
    ".gmail_quote",
    '[role="presentation"]',
  ];

  for (const selector of selectors) {
    const content = document.querySelector(selector);
    if (content && content.innerText.trim().length > 0) {
      return content.innerText.trim();
    }
  }
  return "";
}

function findComposeToolbar() {
  const selectors = [".btC", ".aDh", '[role="toolbar"]', ".gU.Up"];

  for (const selector of selectors) {
    const toolbars = document.querySelectorAll(selector);
    for (const toolbar of toolbars) {
      // Pick the toolbar that is actually visible on screen
      if (toolbar.offsetParent !== null) {
        return toolbar;
      }
    }
  }
  return null;
}

function createToneSelector() {
  const select = document.createElement("select");
  select.className = "ai-tone-selector";
  select.setAttribute("aria-label", "Select Reply Tone");

  const tones = [
    { value: "professional", label: "Professional" },
    { value: "casual", label: "Casual" },
    { value: "friendly", label: "Friendly" },
    { value: "concise", label: "Concise" },
  ];

  tones.forEach((tone) => {
    const option = document.createElement("option");
    option.value = tone.value;
    option.textContent = tone.label;
    select.appendChild(option);
  });

  Object.assign(select.style, {
    height: "36px",
    padding: "0 12px",
    marginRight: "8px",
    borderRadius: "18px",
    border: "1px solid #dadce0",
    backgroundColor: "#f8f9fa",
    color: "#3c4043",
    fontSize: "13px",
    fontFamily: "'Google Sans', Roboto, Arial, sans-serif",
    fontWeight: "500",
    cursor: "pointer",
    outline: "none",
    position: "relative",
    zIndex: "999",
    pointerEvents: "auto",
  });

  // Stop Gmail's toolbar listeners from intercepting dropdown clicks
  ["mousedown", "mouseup", "click", "focus"].forEach((eventType) => {
    select.addEventListener(eventType, (e) => {
      e.stopPropagation();
    });
  });

  return select;
}

function createAIButton() {
  const button = document.createElement("div");
  button.className = "T-I J-J5-Ji aoO v7 T-I-atl L3 ai-reply-button";
  Object.assign(button.style, {
    marginRight: "6px",
    borderRadius: "18px",
    cursor: "pointer",
    userSelect: "none",
    position: "relative",
    zIndex: "999",
    pointerEvents: "auto",
  });
  button.innerHTML = "AI Reply";
  button.setAttribute("role", "button");
  button.setAttribute("tabindex", "0");
  button.setAttribute("data-tooltip", "Generate AI Reply");
  return button;
}

function injectButton() {
  const toolbar = findComposeToolbar();
  if (!toolbar) {
    return;
  }

  // Skip if already present in this active toolbar
  if (toolbar.querySelector(".ai-reply-container")) {
    return;
  }

  console.log("Toolbar found, injecting AI Reply button & tone selector");

  const container = document.createElement("div");
  container.className = "ai-reply-container";
  Object.assign(container.style, {
    display: "inline-flex",
    alignItems: "center",
    verticalAlign: "middle",
    position: "relative",
    zIndex: "999",
  });

  const button = createAIButton();
  const toneSelector = createToneSelector();

  button.addEventListener("mousedown", (e) => {
    e.stopPropagation();
  });

  button.addEventListener("click", async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (button.dataset.loading === "true") return;

    console.log("AI Reply clicked | Selected tone:", toneSelector.value);

    try {
      button.dataset.loading = "true";
      button.innerHTML = "Generating...";
      button.style.opacity = "0.7";
      toneSelector.disabled = true;

      const emailContent = getEmailContent();
      console.log("Email content extracted:", emailContent ? "Yes" : "Empty");

      const response = await fetch("http://localhost:8080/api/email/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailContent: emailContent,
          tone: toneSelector.value,
        }),
      });

      if (!response.ok) {
        throw new Error(`API Request Failed: ${response.status}`);
      }

      const generatedReply = await response.text();
      const composeBox = document.querySelector(
        '[role="textbox"][g_editable="true"]'
      );

      if (composeBox) {
        composeBox.focus();
        document.execCommand("insertText", false, generatedReply);
      } else {
        console.error("Compose box was not found");
      }
    } catch (error) {
      console.error("Error generating reply:", error);
      alert("Failed to generate reply. Check the console for details.");
    } finally {
      button.dataset.loading = "false";
      button.innerHTML = "AI Reply";
      button.style.opacity = "1";
      toneSelector.disabled = false;
    }
  });

  container.appendChild(button);
  container.appendChild(toneSelector);
  toolbar.insertBefore(container, toolbar.firstChild);
}

// Observe DOM changes when opening Reply or Compose
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes);
    const hasComposeElements = addedNodes.some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE &&
        (node.matches('.aDh, .btC, [role="dialog"], [role="textbox"]') ||
          node.querySelector('.aDh, .btC, [role="dialog"], [role="textbox"]'))
    );

    if (hasComposeElements) {
      setTimeout(injectButton, 300);
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

// Also check immediately on page load in case a reply box is already open
setTimeout(injectButton, 1000);