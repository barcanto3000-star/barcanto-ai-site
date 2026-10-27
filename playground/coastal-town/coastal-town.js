// Launch stays unavailable unless the config explicitly enables the approved endpoint.
// Never accept a destination supplied by
// query strings, browser storage, arbitrary user input or unreviewed HTML.
const config = await fetch('launch-config.json', {cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
if (config?.enabled === true) {
  try {
    const url = new URL(config.url);
    if (url.protocol !== 'https:' || url.hostname !== 'town.barcanto.ai' || url.port || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw Error('Unapproved game endpoint');
    const link=document.querySelector('#launch');link.href=url.href;link.hidden=false;link.rel='noreferrer';
    document.querySelector('#availability').textContent='Coastal Town Beta · two visitor seats · subject to Studio availability';
    document.querySelector('#launch-note').textContent='Opens Coastal Town Beta at the Barcanto Studio. No account, payment or invite code required. The Studio must be online and a seat available. Your visit collection is temporary; leaving, refreshing or disconnecting starts a fresh collection next time.';
  } catch { /* A malformed or unapproved config stays safely offline. */ }
}
