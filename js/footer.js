/* ==========================================================================
   IT Guy For A Day - shared footer
   Edit the footer HERE: every page loads this one file.
   Links are built from this script's location, so they work on GitHub Pages,
   on itguyforaday.ca and in any subfolder.
   ========================================================================== */
(function () {
  var script = document.currentScript;
  var B = new URL('..', script.src).href;   // site root, e.g. https://itguyforaday.ca/
  var html = `<footer class="site-footer">
  <div class="glow glow--rust" style="width:520px;height:520px;right:-180px;top:-260px"></div>
  <div class="container">
    <div class="footer-grid">
      <div class="footer-about">
        <a class="brand" href="${B}" aria-label="IT Guy For A Day home"><img class="brand-logo brand-logo--lg" src="${B}img/logo.webp" alt="IT Guy For A Day" width="192" height="64" loading="lazy"></a>
        <p>On-demand IT support for businesses in Toronto and the GTA. Half day or full day, no contract.</p>
        <ul class="footer-links mt-3">
          <li><a href="mailto:info@itguyforaday.ca">info@itguyforaday.ca</a></li>
          <li>30 Bertrand Ave, Unit B106<br>Scarborough, ON M1L 2P5</li>
        </ul>
      </div>
      <nav aria-label="Services"><p class="footer-title">What we fix</p><ul class="footer-links"><li><a href="${B}services/network-setup-and-troubleshooting/">Network setup and troubleshooting</a></li><li><a href="${B}services/hardware-repairs-and-upgrades/">Hardware repairs and upgrades</a></li><li><a href="${B}services/software-installation-and-configuration/">Software installation and configuration</a></li><li><a href="${B}services/data-backup-and-recovery/">Data backup and recovery</a></li><li><a href="${B}services/cybersecurity-assessments/">Cybersecurity assessments</a></li><li><a href="${B}services/">All services</a></li></ul></nav>
      <nav aria-label="Explore"><p class="footer-title">Explore</p><ul class="footer-links"><li><a href="${B}who-we-help/">Who We Help</a></li><li><a href="${B}pricing/">Pricing</a></li><li><a href="${B}how-it-works/">How It Works</a></li><li><a href="${B}service-areas/">Service Areas</a></li><li><a href="${B}locations/">Locations</a></li><li><a href="${B}ongoing-it/">Ongoing IT</a></li><li><a href="${B}about-us/">About</a></li><li><a href="${B}faq/">FAQ</a></li><li><a href="${B}contact-us/">Book a Day</a></li></ul></nav>
      <div>
        <p class="footer-title">Legal</p>
        <ul class="footer-links"><li><a href="${B}privacy-policy/">Privacy Policy</a></li><li><a href="${B}terms/">Terms</a></li></ul>
        <div class="btn-row mt-4"><a class="btn btn--primary" href="${B}contact-us/">Book a day<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
      </div>
    </div>
    <p class="footer-cities">IT support in <a href="${B}locations/scarborough/">Scarborough</a> · <a href="${B}locations/north-york/">North York</a> · <a href="${B}locations/etobicoke/">Etobicoke</a> · <a href="${B}locations/mississauga/">Mississauga</a> · <a href="${B}locations/brampton/">Brampton</a> · <a href="${B}locations/vaughan/">Vaughan</a> · <a href="${B}locations/markham/">Markham</a> · <a href="${B}locations/richmond-hill/">Richmond Hill</a> · <a href="${B}locations/">all locations</a></p>
  </div>
  <div class="footer-bottom">
    <div class="container" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem">
      <span>&copy; <span data-year>2026</span> IT Guy For A Day. All rights reserved.</span>
      <span>Business clients only &middot; Toronto and the GTA</span>
    </div>
  </div>
</footer>`;
  var slot = document.getElementById('site-footer');
  if (slot) slot.outerHTML = html;
})();
