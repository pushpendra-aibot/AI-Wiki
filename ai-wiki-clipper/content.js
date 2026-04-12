chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_PAGE_CONTENT') {
    const title = document.title || '';
    const url = window.location.href || '';
    
    // Extract meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    const description = metaDesc ? metaDesc.getAttribute('content') || '' : '';

    // Extract main text content prioritizing article > main > body
    let contentElement = document.querySelector('article');
    if (!contentElement) {
      contentElement = document.querySelector('main');
    }
    if (!contentElement) {
      contentElement = document.body;
    }

    let fullText = contentElement ? contentElement.innerText || '' : '';
    // Provide a larger excerpt for better Claude/OpenAI analysis without hitting huge token bounds
    let excerpt = fullText.substring(0, 15000);

    const domain = window.location.hostname || '';
    const clippedAt = new Date().toISOString();

    sendResponse({
      title,
      url,
      description,
      excerpt,
      fullText,
      domain,
      clippedAt
    });
  }
  return true; // Optional: keeps sendResponse channel open, though we use it synchronously here.
});
