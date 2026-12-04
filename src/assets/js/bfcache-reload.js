window.addEventListener('pageshow', (e) => {
  if (e.persisted) window.location.reload();
});
