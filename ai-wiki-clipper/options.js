document.addEventListener('DOMContentLoaded', () => {
  const inputApiKey = document.getElementById('apikey');
  const inputFolder = document.getElementById('folder');
  const inputContext = document.getElementById('context');
  const btnSave = document.getElementById('btn-save');
  const toast = document.getElementById('toast');

  // Load existing settings
  chrome.storage.sync.get(['openaiApiKey', 'saveFolder', 'wikiContext'], (result) => {
    if (result.openaiApiKey) {
      inputApiKey.value = result.openaiApiKey;
    }
    inputFolder.value = result.saveFolder || 'wiki-raw';
    if (result.wikiContext) {
      inputContext.value = result.wikiContext;
    }
  });

  // Save settings
  btnSave.addEventListener('click', () => {
    const openaiApiKey = inputApiKey.value.trim();
    const saveFolder = inputFolder.value.trim() || 'wiki-raw';
    const wikiContext = inputContext.value.trim();

    chrome.storage.sync.set({
      openaiApiKey,
      saveFolder,
      wikiContext
    }, () => {
      // Show toast
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    });
  });
});
