TEKS · TSA TSUB (PWA) - how to put it on GitHub Pages
1. On GitHub, create a NEW public repository. Use a name you have never used for another app, for example:  teks-tsa-tsub
   (A different repo name gives a different link, so your phone will install it as a separate app.)
2. Upload everything inside this folder (index.html, sw.js, manifest.webmanifest, js/, assets/, icons/, peerjs.min.js, .nojekyll, ...) to the repo root.
3. Repo Settings > Pages > Source: "Deploy from a branch" > main > / (root) > Save.
4. After a minute, open  https://YOUR-NAME.github.io/teks-tsa-tsub/  on your phone and use "Add to Home screen / Install".
Updating later: upload the changed files, then in sw.js change  const C='teks-tsa-tsub-v2'  to v2 so phones refresh their saved copy.
