class LongmanScraper {
  constructor() {
    this.inputSelector = '.search-input-container > input, input.search-input';
    this.submitButtonSelector = '.search_form > button[type="submit"], button.search-btn';
  }

  // Detects if spelling checked page, didyoumean suggestions or empty search page is showing
  isNotFoundPage() {
    const pageTitle = document.querySelector("h1.pagetitle");
    const hasDidYouMean = !!document.querySelector(".didyoumean") || !!document.querySelector(".search_results");
    const hasSuggestions = document.body.innerText.includes("No results found") || document.body.innerText.includes("Did you mean");
    const spellingMatch = window.location.href.includes("/search/") || window.location.href.includes("/spellcheck/");
    
    return !pageTitle && (hasDidYouMean || hasSuggestions || spellingMatch);
  }

  // Extract all content safely using optimal chaining methods to handle layout differences
  extractWordData() {
    try {
      const pageTitleEl = document.querySelector("h1.pagetitle");
      if (!pageTitleEl) return null;

      const word = pageTitleEl.textContent.trim();
      const pos = document.querySelector('span.POS')?.textContent?.trim() || 
                  document.querySelector('span.GRAM')?.textContent?.trim() || '';

      const pronounciations = Array.from(document.querySelectorAll('span.speaker.brefile.hideOnAmp, span.speaker'))
        .map(el => el.getAttribute("data-src-mp3"))
        .filter(Boolean);

      const translations = [];
      const translationsDom = document.querySelectorAll('.dictlink > span .Sense, .Sense');

      translationsDom.forEach(dom => {
        const defEl = dom.querySelector('span .DEF, .DEF');
        if (!defEl) return;

        const def = defEl.textContent.trim();
        const exampleDoms = dom.querySelectorAll('span .EXAMPLE, .EXAMPLE');
        
        const exs = Array.from(exampleDoms).map(exDom => {
          const text = exDom.textContent.trim();
          const audioEl = exDom.querySelector('span[data-src-mp3], .speaker');
          return {
            text,
            audioLink: audioEl ? audioEl.getAttribute("data-src-mp3") : ""
          };
        });

        translations.push({ def, exs });
      });

      return {
        word,
        translations,
        pronounciations,
        pos,
        notFound: false,
        scrapedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error("[Bilingua Scraper] Extraction error:", error);
      return null;
    }
  }

  searchWord(word) {
    const input = document.querySelector(this.inputSelector);
    const submitBtn = document.querySelector(this.submitButtonSelector);

    if (input && submitBtn) {
      input.value = word;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      submitBtn.click();
    } else {
      console.warn("[Bilingua Scraper] Input elements missing on this layout. Continuing queue.");
      // Skip word if search box cannot be manipulated in current state to prevent blocking
      chrome.storage.local.get(["wordQueue", "scrapedWords"], (store) => {
        this.processNext(store.wordQueue, store.scrapedWords);
      });
    }
  }

  async run() {
    chrome.storage.local.get(["isScrapingActive", "wordQueue", "scrapedWords", "lastAttemptedWord"], (store) => {
      const { isScrapingActive, wordQueue, scrapedWords, lastAttemptedWord } = store;

      if (!isScrapingActive) {
        console.log("[Bilingua Scraper] Automation paused.");
        return;
      }

      // Check if word not found
      if (this.isNotFoundPage()) {
        if (lastAttemptedWord) {
          const alreadyMarked = scrapedWords.some(item => item.word.toLowerCase() === lastAttemptedWord.toLowerCase());
          if (!alreadyMarked) {
            scrapedWords.push({
              word: lastAttemptedWord,
              notFound: true,
              scrapedAt: new Date().toISOString()
            });
            chrome.storage.local.set({ scrapedWords }, () => {
              console.log(`[Bilingua Scraper] Word "${lastAttemptedWord}" marked as NOT FOUND.`);
            });
          }
        }
        this.processNext(wordQueue, scrapedWords);
        return;
      }

      // If page is valid, attempt scrape
      const currentUrl = window.location.href;
      const isWordPage = currentUrl.includes("/dictionary/");

      if (isWordPage) {
        const entry = this.extractWordData();
        if (entry && entry.word) {
          const isDuplicate = scrapedWords.some(item => item.word.toLowerCase() === entry.word.toLowerCase());
          if (!isDuplicate) {
            scrapedWords.push(entry);
            chrome.storage.local.set({ scrapedWords });
            console.log(`[Bilingua Scraper] Scraped: "${entry.word}"`);
          }
        }
        this.processNext(wordQueue, scrapedWords);
      } else {
        // Safe navigation kickoff if scraper started on a landing/home page
        this.processNext(wordQueue, scrapedWords);
      }
    });
  }

  processNext(wordQueue, scrapedWords) {
    if (wordQueue && wordQueue.length > 0) {
      const nextWord = wordQueue.shift();
      chrome.storage.local.set({ 
        wordQueue, 
        lastAttemptedWord: nextWord 
      }, () => {
        console.log(`[Bilingua Scraper] Searching next: "${nextWord}"`);
        this.searchWord(nextWord);
      });
    } else {
      chrome.storage.local.set({ isScrapingActive: false, lastAttemptedWord: "" }, () => {
        console.info("[Bilingua Scraper] Completed queue processing.");
      });
    }
  }
}

// Handler for user manually wanting to scrape whatever custom tab they are looking at
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "scrapeCurrentTabManual") {
    const scraperInstance = new LongmanScraper();
    const data = scraperInstance.extractWordData();
    if (data) {
      chrome.storage.local.get(["scrapedWords"], (res) => {
        const scrapedWords = res.scrapedWords ?? [];
        const isDuplicate = scrapedWords.some(item => item.word.toLowerCase() === data.word.toLowerCase());
        if (!isDuplicate) {
          scrapedWords.push(data);
          chrome.storage.local.set({ scrapedWords }, () => {
            sendResponse({ success: true, word: data.word });
          });
        } else {
          sendResponse({ success: false, reason: "already_exists", word: data.word });
        }
      });
    } else {
      sendResponse({ success: false, reason: "cannot_extract" });
    }
    return true; 
  }
});

// Run script logic on page load
const scraperInstance = new LongmanScraper();
setTimeout(() => {
  scraperInstance.run();
}, 1200);
