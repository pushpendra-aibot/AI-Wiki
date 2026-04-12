chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ANALYZE_CONTENT') {
    chrome.storage.sync.get(['openaiApiKey', 'wikiContext'], async (result) => {
      const apiKey = result.openaiApiKey;
      const wikiContext = result.wikiContext || '';
      
      if (!apiKey) {
        sendResponse({ error: 'API key not found. Please set it in options.' });
        return;
      }

      const { title, url, domain, excerpt } = request.payload;

      let systemContext = "You are maintaining a personal AI knowledge wiki. A new article has been clipped.\n";
      if (wikiContext) {
        systemContext += `\nWiki Context:\n${wikiContext}\n\n`;
      }

      const userContent = `${systemContext}Article Title: ${title}
Source: ${domain}
URL: ${url}
Excerpt: ${excerpt}

Respond ONLY with valid JSON in this exact format:
{
  "line1": "Key insight: what new idea or fact this article introduces",
  "line2": "Connections: which AI topics, people, or concepts this links to",
  "line3": "Wiki action: which pages to update or create (e.g. 'Update: openai.md, gpt-models.md | Create: gpt-5.md')",
  "tags": ["tag1", "tag2", "tag3"],
  "suggestedFilename": "gpt-5-openai-release.md"
}`;

      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content: 'You are a knowledge wiki assistant. Always respond with valid JSON only.'
              },
              {
                role: 'user',
                content: userContent
              }
            ]
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          sendResponse({ error: errorData.error?.message || `API call failed with status ${response.status}.` });
          return;
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        const parsedJson = JSON.parse(content);
        sendResponse({ result: parsedJson });

      } catch (err) {
        console.error("API error:", err);
        sendResponse({ error: err.message || 'Network error occurred.' });
      }
    });

    // We must return true to indicate the response is sent asynchronously
    return true;
  }
});
