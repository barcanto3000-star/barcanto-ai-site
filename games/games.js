(() => {
  const form = document.querySelector('#game-inquiry');
  const draft = document.querySelector('#ws-draft');
  const draftText = document.querySelector('#ws-draft-text');
  const retry = document.querySelector('#ws-retry');
  const status = document.querySelector('#ws-status');
  const copyStatus = document.querySelector('#ws-copy-status');
  const fields = form.elements;

  form.addEventListener('input', (event) => {
    if (event.target.setCustomValidity) event.target.setCustomValidity('');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = (name) => fields.namedItem(name).value.trim();
    for (const name of ['idea', 'platform', 'contact']) {
      const field = fields.namedItem(name);
      field.setCustomValidity(value(name) ? '' : 'Please fill out this field.');
    }
    if (!form.reportValidity()) return;

    const body = [
      ...(value('name') ? ['Name: ' + value('name')] : []),
      'Game idea: ' + value('idea'),
      'Platform: ' + value('platform'),
      'Contact: ' + value('contact')
    ].join('\n\n').replace(/\r?\n/g, '\r\n');
    const subject = 'Video game inquiry';
    const url = 'mailto:hello@barcanto.ai?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    draftText.value = body.replace(/\r\n/g, '\n');
    retry.href = url;
    draft.hidden = false;
    copyStatus.textContent = '';
    status.textContent = 'Your inquiry hasn’t been sent yet. Send the draft from your email app. If it didn’t open, copy your inquiry and email it to hello@barcanto.ai.';
    window.location.href = url;
  });

  document.querySelector('#ws-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      copyStatus.textContent = 'Copied.';
    } catch {
      draftText.focus();
      draftText.select();
      copyStatus.textContent = 'Select and copy the inquiry above.';
    }
  });
})();
