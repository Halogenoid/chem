// Preserve bookmarks from the original combined model lesson.
const modelRoutes = {
  "multi": "box",
  "tunnel": "box",
  "vibration": "vibration",
  "mass": "vibration",
  "oscillator-waves": "vibration",
  "hermite": "vibration",
  "ir": "vibration",
  "force": "vibration",
  "diatomics": "vibration",
  "rotation": "rotation",
  "sphere": "rotation",
  "harmonics": "rotation",
  "rotation-lines": "rotation",
  "bond": "rotation"
};
function followModelBookmark() {
  const id = location.hash.slice(1);
  if (Object.hasOwn(modelRoutes, id)) location.replace(modelRoutes[id] + '/' + location.search + location.hash);
}
followModelBookmark();
window.addEventListener('hashchange', followModelBookmark);
