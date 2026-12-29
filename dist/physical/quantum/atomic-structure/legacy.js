// Keep links to the original lesson working while this directory is pending.
function followHydrogenLink() {
  const topics = ['bohr', 'radius', 'spectrum', 'lyman-long', 'lyman', 'balmer', 'limits'];
  if (topics.includes(location.hash.slice(1))) {
    location.replace('../fundamentals/' + location.search + location.hash);
  }
}
followHydrogenLink();
window.addEventListener('hashchange', followHydrogenLink);
