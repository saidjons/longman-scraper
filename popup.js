document.addEventListener("DOMContentLoaded", () => {
  const elements = {
    scrapeToggle: document.getElementById("scrapeToggle"),
    statusText: document.getElementById("statusText"),
    queueCount: document.getElementById("queueCount"),
    scrapedCount: document.getElementById("scrapedCount"),
    wordsInput: document.getElementById("wordsInput"),
    addWordsBtn: document.getElementById("addWordsBtn"),
    copyClipboardBtn: document.getElementById("copyClipboardBtn"),
    downloadJsonBtn: document.getElementById("downloadJsonBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    scrapeCurrentTabBtn: document.getElementById("scrapeCurrentTabBtn"),
    feedbackBox: document.getElementById("feedbackBox")
  };

  // Helper: Display custom, temporary system notices instead of utilizing disruptive alert dialogs
  const showNotification = (message, isError = false) => {
    elements.feedbackBox.textContent = message;
    elements.feedbackBox.className = `mt-3 p-2 rounded-lg text-center text-xs font-semibold block ${
      isError ? "bg-red-50 text-red-600 border border-red-200" : "bg-green-50 text-green-600 border border-green-200"
    }`;
    setTimeout(() => {
      elements.feedbackBox.className = "hidden";
    }, 3000);
  };

  // Update popup dashboard layout data and switch positions
  const updateUI = () => {
    chrome.storage.local.get(["isScrapingActive", "wordQueue", "scrapedWords"], (result) => {
      const active = result.isScrapingActive ?? false;
      const queue = result.wordQueue ?? [];
      const scraped = result.scrapedWords ?? [];

      elements.scrapeToggle.checked = active;
      elements.statusText.textContent = active ? "Active" : "Off";
      elements.statusText.className = `ml-2 text-sm font-semibold ${active ? "text-blue-600" : "text-gray-700"}`;
      elements.queueCount.textContent = queue.length;
      elements.scrapedCount.textContent = scraped.length;
    });
  };

  // Listen to Storage updates dynamically so popup syncs in real-time
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") {
      updateUI();
    }
  });

  // Toggle activation state listener
  elements.scrapeToggle.addEventListener("change", (e) => {
    const isChecked = e.target.checked;
    chrome.storage.local.set({ isScrapingActive: isChecked }, () => {
      showNotification(isChecked ? "Automation started! Open a word on Longman." : "Scraping paused.");
      
      // If turning on, check if we need to redirect/kickstart the process
      if (isChecked) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const currentTab = tabs[0];
          if (currentTab && currentTab.url.includes("ldoceonline.com")) {
            // Reload the tab to run content script logic immediately
            chrome.tabs.reload(currentTab.id);
          }
        });
      }
    });
  });

  // Append new words into target storage array
// Append new words into target storage array
elements.addWordsBtn.addEventListener("click", () => {
  const text = elements.wordsInput.value.trim();
  if (!text) {
    showNotification("Please enter at least one word first.", true);
    return;
  }

  // Parse words, preserving phrasal verbs and handling multiple formats
  let newWords = [];
  
  // Check if input is JSON array format like ["get","get over"]
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      newWords = parsed
        .map(item => String(item).trim().toLowerCase())
        .filter(item => item.length > 0);
    }
  } catch (e) {
    // Not JSON, fall back to line/separator parsing
    // Split by newlines first, then by commas, but preserve spaces within entries
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    lines.forEach(line => {
      // Split by commas, but handle each part
      const parts = line.split(',').map(p => p.trim());
      parts.forEach(part => {
        // If part contains spaces (like "get over"), keep it as one entry
        if (part.length > 0) {
          newWords.push(part.toLowerCase());
        }
      });
    });
  }

  if (newWords.length === 0) {
    showNotification("Could not parse any valid words.", true);
    return;
  }

  chrome.storage.local.get(["wordQueue"], (result) => {
    const currentQueue = result.wordQueue ?? [];
    const updatedQueue = [...currentQueue, ...newWords];
    
    chrome.storage.local.set({ wordQueue: updatedQueue }, () => {
      elements.wordsInput.value = "";
      showNotification(`Added ${newWords.length} words to scraping queue.`);
    });
  });
});
  // Manually scrape current tab (For custom / manual search page support)
  if (elements.scrapeCurrentTabBtn) {
    elements.scrapeCurrentTabBtn.addEventListener("click", () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        if (!activeTab || !activeTab.url.includes("ldoceonline.com")) {
          showNotification("Please navigate your browser to Longman Dictionary first.", true);
          return;
        }

        chrome.tabs.sendMessage(activeTab.id, { action: "scrapeCurrentTabManual" }, (response) => {
          if (chrome.runtime.lastError) {
            showNotification("Unable to reach tab. Please reload the tab and try again.", true);
            return;
          }

          if (response && response.success) {
            showNotification(`Manually saved entry: "${response.word}"!`);
          } else if (response && response.reason === "already_exists") {
            showNotification(`"${response.word}" is already in your results list.`, true);
          } else {
            showNotification("Could not extract data. Make sure you are on a word definition page.", true);
          }
        });
      });
    });
  }

  // Copy extracted data block directly to system clipboard
  elements.copyClipboardBtn.addEventListener("click", () => {
    chrome.storage.local.get(["scrapedWords"], (result) => {
      const list = result.scrapedWords ?? [];
      if (list.length === 0) {
        showNotification("No data available to copy yet.", true);
        return;
      }

      const jsonString = JSON.stringify(list, null, 2);
      
      // Copy to clipboard fallback mechanism
      const dummyTextArea = document.createElement("textarea");
      dummyTextArea.value = jsonString;
      document.body.appendChild(dummyTextArea);
      dummyTextArea.select();
      
      try {
        const success = document.execCommand("copy");
        if (success) {
          showNotification("Extracted data copied to clipboard!");
        } else {
          showNotification("Unable to copy to clipboard.", true);
        }
      } catch (err) {
        showNotification("Clipboard copy action failed.", true);
      } finally {
        document.body.removeChild(dummyTextArea);
      }
    });
  });

  // Export current results as local physical JSON file attachment
  elements.downloadJsonBtn.addEventListener("click", () => {
    chrome.storage.local.get(["scrapedWords"], (result) => {
      const list = result.scrapedWords ?? [];
      if (list.length === 0) {
        showNotification("No scraped content to download.", true);
        return;
      }

      const blob = new Blob([JSON.stringify(list, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      
      const downloadAnchor = document.createElement("a");
      downloadAnchor.href = url;
      downloadAnchor.download = `longman_scraped_words_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
      URL.revokeObjectURL(url);
      
      showNotification("Export initiated successfully.");
    });
  });

  // Flush extension state data
  elements.clearAllBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to completely clear the queue and all scraped data?")) {
      chrome.storage.local.set({
        isScrapingActive: false,
        wordQueue: [],
        scrapedWords: [],
        lastAttemptedWord: ""
      }, () => {
        showNotification("Extension wiped clean.");
      });
    }
  });

  // Initial dashboard render on open
  updateUI();
});
