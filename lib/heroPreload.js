// Match the responsive picture in app/page.js so the browser fetches
// only one photo. The headline is static and requires no script or cookie.
export const HERO_PRELOAD = `(function(){try{
if(location.pathname!=="/")return;
var mob=window.matchMedia&&window.matchMedia("(max-width: 768px)").matches;
var l=document.createElement("link");l.rel="preload";l.as="image";
if(mob){
l.setAttribute("imagesrcset","/images/hero-drive-phone-640.webp 640w, /images/hero-drive-phone-800.webp 800w, /images/hero-drive-phone-956.webp 956w");
l.setAttribute("imagesizes","calc(100vw - 32px)");
}else{
l.setAttribute("imagesrcset","/images/hero-drive-wide-800.webp 800w, /images/hero-drive-wide-1346.webp 1346w");
l.setAttribute("imagesizes","(min-width: 1200px) 760px, (min-width: 769px) 720px, 100vw");
}
l.setAttribute("fetchpriority","high");document.head.appendChild(l);
 }catch(_){}})();`;
