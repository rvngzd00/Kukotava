export function GoogleMapEmbed({ branch }) {
  return (
    <iframe className="map-frame" title={branch.name} src={branch.mapsEmbedUrl}
      referrerPolicy="no-referrer" allowFullScreen />
  );
}
