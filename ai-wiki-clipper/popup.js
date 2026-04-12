document.addEventListener('DOMContentLoaded', () => {
  const stateNoApiKey = document.getElementById('state-no-api-key');
  const stateReady = document.getElementById('state-ready');
  const stateLoading = document.getElementById('state-loading');
  const stateResult = document.getElementById('state-result');
  
  let pageData = null;
  let analysisResult = null;

  function showState(stateElement) {
    stateNoApiKey.classList.add('hidden');
    stateReady.classList.add('hidden');
    stateLoading.classList.add('hidden');
    stateResult.classList.add('hidden');
    stateElement.classList.remove('hidden');
  }

  // 1. Check API Key
  chrome.storage.sync.get(['openaiApiKey'], (result) => {
    if (!result.openaiApiKey) {
      showState(stateNoApiKey);
    } else {
      // 2. Get Page Content
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length === 0) return;
        chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_PAGE_CONTENT' }, (response) => {
          if (chrome.runtime.lastError || !response) {
            // Handle error or no content script
            document.getElementById('ready-domain').textContent = "Unknown domain";
            document.getElementById('ready-title').textContent = "Cannot read this page/wait for load.";
          } else {
            pageData = response;
            document.getElementById('ready-domain').textContent = response.domain;
            document.getElementById('ready-title').textContent = response.title;
          }
          showState(stateReady);
        });
      });
    }
  });

  // Open settings
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
  document.getElementById('link-settings').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  // Clip & Analyze
  document.getElementById('btn-clip').addEventListener('click', () => {
    if (!pageData) return;
    
    showState(stateLoading);
    
    chrome.runtime.sendMessage({
      type: 'ANALYZE_CONTENT',
      payload: pageData
    }, (response) => {
      if (chrome.runtime.lastError || !response || response.error) {
        alert("Error: " + (chrome.runtime.lastError?.message || response?.error || "Unknown error"));
        showState(stateReady);
        return;
      }
      
      analysisResult = response.result;
      
      document.getElementById('res-line1').textContent = analysisResult.line1;
      document.getElementById('res-line2').textContent = analysisResult.line2;
      document.getElementById('res-line3').textContent = analysisResult.line3;
      
      const tagsContainer = document.getElementById('res-tags');
      tagsContainer.innerHTML = '';
      if (analysisResult.tags && Array.isArray(analysisResult.tags)) {
        analysisResult.tags.forEach(tag => {
          const el = document.createElement('span');
          el.className = 'tag';
          el.textContent = '#' + tag;
          tagsContainer.appendChild(el);
        });
      }
      
      showState(stateResult);
    });
  });

  // Dismiss
  document.getElementById('btn-dismiss').addEventListener('click', () => {
    window.close();
  });

  // Save to Wiki
  document.getElementById('btn-save').addEventListener('click', () => {
    if (!pageData || !analysisResult) return;

    chrome.storage.sync.get(['saveFolder'], (result) => {
      const folder = result.saveFolder || 'wiki-raw';
      
      const tagsStr = (analysisResult.tags || []).join(', ');
      
      const markdown = `---
title: "${pageData.title.replace(/"/g, '\\"')}"
source: "${pageData.url}"
domain: "${pageData.domain}"
clipped: "${pageData.clippedAt.split('T')[0]}"
tags: [${tagsStr}]
---

# ${pageData.title}

> **Wiki Note:** ${analysisResult.line1}
> **Connects to:** ${analysisResult.line2}
> **Action:** ${analysisResult.line3}

---

${pageData.fullText || pageData.excerpt}
`;

      const blob = new Blob([markdown], { type: 'text/markdown' });
      const dlUrl = URL.createObjectURL(blob);
      const filename = analysisResult.suggestedFilename || 'clipped-article.md';

      chrome.downloads.download({
        url: dlUrl,
        filename: `${folder}/${filename}`,
        saveAs: false
      }, () => {
        window.close();
      });
    });
  });
});
