// Chrome Extension Background Service Worker
// Manages scraping state, target word queue, and results via chrome.storage

chrome.runtime.onInstalled.addListener(() => {
  // Initialize default extension storage configuration
  chrome.storage.local.get(["isScrapingActive", "wordQueue", "scrapedWords"], (result) => {
    chrome.storage.local.set({
      isScrapingActive: result.isScrapingActive ?? false,
      wordQueue: result.wordQueue ?? [],
      scrapedWords: result.scrapedWords ?? []
    });
  });
});

// Listener to handle coordination or state updates between background, popup, and content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getScraperState") {
    chrome.storage.local.get(["isScrapingActive", "wordQueue"], (res) => {
      sendResponse(res);
    });
    return true; // Keep response channel open for async fetch
  }
});
