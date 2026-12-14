import { useState } from "react";
import { GoogleMapEmbed } from "./GoogleMapEmbed";

export function LocationSection({ branches, settings, t, pickField }) {
  const [selectedId, setSelectedId] = useState(null);
  const branch = branches.find(b => b.id === selectedId) || branches[0];
  const hours = branch && pickField(branch, "hours");
  const phone = branch?.phone || settings.contact_phone || "+371 67 28 38 08";
  const email = branch?.email || settings.contact_email;
  return (
    <section id="location" className="visit" aria-labelledby="location-heading">
      <div>
        <p className="eyebrow">{t.location.eyebrow}</p>
        <h2 id="location-heading">{t.location.heading}</h2>
        {branches.length > 1 && <div className="catalog-filters" role="group" aria-label={t.location.branchLabel}>
          {branches.map(b => <button key={b.id} type="button" aria-pressed={b.id === branch.id}
            onClick={() => setSelectedId(b.id)}>{b.addressLine}</button>)}
        </div>}
        <dl className="location-meta-list">
          <div><dt>{t.location.addressLabel}</dt>
            <dd>{branch ? [branch.addressLine, branch.city, branch.postalCode].filter(Boolean).join(", ") : t.atmosphere.eyebrow}</dd>
          </div>
          {hours && <div><dt>{t.location.hoursLabel}</dt><dd>{hours}</dd></div>}
          <div><dt>{t.location.phoneLabel}</dt><dd><a href={"tel:" + phone.replace(/\s+/g, "")}>{phone}</a></dd></div>
          {email && <div><dt>{t.location.emailLabel}</dt><dd><a href={"mailto:" + email}>{email}</a></dd></div>}
        </dl>
        {branch?.mapsDirectionsUrl && <a className="visit-link" href={branch.mapsDirectionsUrl}
          target="_blank" rel="noreferrer">{t.location.directions}</a>}
      </div>
      {branch?.mapsEmbedUrl && <GoogleMapEmbed key={branch.id} branch={branch} />}
    </section>
  );
}
