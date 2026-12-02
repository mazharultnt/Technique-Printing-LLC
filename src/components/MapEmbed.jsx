import { BUSINESS } from "../config.js";
import LazyMount from "./LazyMount.jsx";

/** Official Google Maps embed for Technique Printing LLC, Dragon Mart 1. Full width, responsive, loads only when scrolled near. */
export default function MapEmbed({ height = 380 }) {
  return (
    <div className="map w-full" style={{ height }}>
      <LazyMount minHeight={height} rootMargin="300px">
        <iframe
          title="Google Map: Technique Printing LLC, Dragon Mart 1, International City, Dubai"
          src={BUSINESS.mapEmbedSrc}
          width="600" height="450"
          loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          style={{ border: 0, width: "100%", height }}
        />
      </LazyMount>
    </div>
  );
}
