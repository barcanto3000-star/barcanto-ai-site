(() => {
  const form = document.querySelector('#website-inquiry');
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
    for (const name of ['name', 'needs', 'contact']) {
      const field = fields.namedItem(name);
      field.setCustomValidity(value(name) ? '' : 'Please fill out this field.');
    }
    if (!form.reportValidity()) return;

    const body = [
      'Name: ' + value('name'),
      'Business or brand: ' + (value('business') || 'Not provided'),
      'What I need: ' + value('needs'),
      'Existing website or Facebook page: ' + (value('existing') || 'None provided'),
      'Contact: ' + value('contact')
    ].join('\n\n').replace(/\r?\n/g, '\r\n');
    const subject = 'Website inquiry' + (value('business') ? ' — ' + value('business') : '');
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
