/** Links to other sites, including those written in the docs, open in a new tab without passing the opener or referrer. */
function markExternal() {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')) {
    if (a.host === location.host) continue;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
}

markExternal();
document.addEventListener("astro:page-load", markExternal);
