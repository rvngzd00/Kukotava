import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { mediaFor } from "../data/presentation";

gsap.registerPlugin(ScrollTrigger);

function Pastry({ product, incoming, onReady }) {
  const { sources, pose } = mediaFor(product);
  const [source, setSource] = useState(0);
  const [width, rotation, x, y] = pose;
  const image = useRef(null);

  // Try the next format on a stalled asset. Never leave navigation locked.
  useLayoutEffect(() => {
    const node = image.current;
    if (!node) {
      if (incoming) onReady();
      return;
    }
    let live = true;
    const fail = () => {
      if (live) setSource(source + 1);
    };
    const timer = setTimeout(fail, 4500);
    node.decode().then(() => {
      clearTimeout(timer);
      if (live && incoming) onReady();
    }).catch(() => {
      clearTimeout(timer);
      fail();
    });
    return () => { live = false; clearTimeout(timer); };
  }, [source, incoming]);

  return (
    <div data-actor={product.id} className={incoming ? "incoming" : ""}>
      <div className="pastry-position" style={{
        "--width": width + "%", "--rotation": rotation + "deg", "--x": x + "%", "--y": y + "%",
      }}>
        {sources[source] ? (
          <img ref={image} className="pastry" alt="" draggable="false" fetchPriority="high" {...sources[source]} />
        ) : <span className="plate-monogram">K</span>}
      </div>
    </div>
  );
}

export function DessertProductStage({ motion, reducedMotion, label, t }) {
  const rig = useRef(null);
  const [plate, setPlate] = useState(0);
  useLayoutEffect(() => {
    if (reducedMotion) return;
    const context = gsap.context(() => {
      gsap.to(rig.current, {
        rotationX: 16, rotationZ: -8, scale: .975, ease: "none",
        scrollTrigger: {
          trigger: rig.current.closest(".dessert-scene"),
          start: "top top", end: "bottom 15%", scrub: .35, invalidateOnRefresh: true,
        },
      });
    }, rig);
    return () => context.revert();
  }, [reducedMotion]);

  return (
    <div className="dessert-product-stage" tabIndex={0} role="group" ref={motion.stage}
      aria-label={label} aria-describedby="dessert-hint" aria-busy={!!motion.move} {...motion.events}>
      <span className="sr-only" id="dessert-hint">{t.hero.swipeHint}</span>
      <div className="plate-rig" ref={rig} aria-hidden="true">
        {plate === 2 ? <div className="plate-backup" /> : <img className="stage-plate" alt="" width="1400" height="1400" draggable="false"
          src={plate ? "/media/brand/plate-clean-960.png" : "/media/v2/plate-transparent.webp"}
          fetchPriority="high" onError={() => setPlate(plate + 1)} />}
        <div className="pastry-drag">
          {motion.actors.map((item, i) => <Pastry key={item.id} product={item} incoming={i === 1} onReady={motion.onReady} />)}
        </div>
      </div>
    </div>
  );
}
