import { useRef } from "react";

export function Footer({ settings, branches, t, pickField, pickSetting }) {
  const dialog = useRef(null);
  const opener = useRef(null);
  const branch = branches[0];
  const phone = settings.contact_phone || branch?.phone || "+371 67 28 38 08";
  const email = settings.contact_email || branch?.email;
  // Existing CMS records may still describe the former click-to-load map.
  const privacy = pickSetting(settings, "privacy_notice").replace(t.location.previousMapNotice, t.location.mapNotice);
  const social = ["Instagram", "Facebook", "Wolt"].filter(name => settings[name.toLowerCase() + "_url"]);
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-grid">
        <div>
          <a href="#top"><img src="/media/brand/logo-official-480.webp" alt="Kūkotava" width="174" height="65" loading="lazy" /></a>
          <p>{pickSetting(settings, "tagline")}</p>
          <p>{settings.legal_entity}</p>
        </div>
        <div>
          <h3>{t.footer.navHeading}</h3>
          <ul>{["desserts", "drinks", "atmosphere", "about", "location"].map(id =>
            <li key={id}><a href={"#" + id}>{t.nav[id]}</a></li>)}</ul>
        </div>
        <div>
          <h3>{t.footer.visitHeading}</h3>
          <ul>
            {branch && <li>{branch.addressLine}, {branch.city}</li>}
            {branch && <li>{pickField(branch, "hours")}</li>}
            <li><a href={"tel:" + phone.replace(/\s+/g, "")}>{phone}</a></li>
            {email && <li><a href={"mailto:" + email}>{email}</a></li>}
          </ul>
        </div>
        {social.length > 0 && <div>
          <h3>{t.footer.connectHeading}</h3>
          <ul className="footer-social">{social.map(name => <li key={name}>
            <a href={settings[name.toLowerCase() + "_url"]} target="_blank" rel="noreferrer">{name}</a>
          </li>)}</ul>
        </div>}
      </div>
      <div className="footer-bottom">
        <span>© {settings.established_year || "2009"}–{new Date().getFullYear()} Kūkotava · {t.footer.copyright}</span>
        <strong className="site-signature"><a className="creator-link" href="https://rvngzd.com/" target="_blank" rel="noopener noreferrer">CRAFTED BY RVNGZD ©</a></strong>
        {privacy && <button type="button" ref={opener} onClick={() => dialog.current.showModal()}>{t.footer.privacy}</button>}
        <a href="#top">{t.footer.backToTop}</a>
      </div>
      <dialog ref={dialog} className="privacy" aria-labelledby="privacy-title"
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
        onClose={() => opener.current?.focus({preventScroll:true})}>
        <div>
          <h2 id="privacy-title">{t.footer.privacy}</h2>
          <p>{privacy}</p>
          <button type="button" className="primary-editorial-btn" onClick={() => dialog.current.close()}>{t.footer.close}</button>
        </div>
      </dialog>
    </footer>
  );
}
