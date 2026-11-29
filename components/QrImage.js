"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

// Renders a QR code for `text` and offers a PNG download. Generation
// happens entirely in the visitor's browser.
export default function QrImage({ text, size = 168, showDownload = true }) {
  const [src, setSrc] = useState("");
  const fileName = useRef("qr-code.png");

  useEffect(() => {
    let live = true;
    if (!text) return;
    try {
      const code = new URL(text).pathname.replace(/\//g, "") || "link";
      fileName.current = `qr-${code}.png`;
    } catch { /* keep default name */ }
    QRCode.toDataURL(text, {
      width: 512,
      margin: 2,
      color: { dark: "#2e1065", light: "#ffffff" },
    })
      .then((url) => { if (live) setSrc(url); })
      .catch(() => { if (live) setSrc(""); });
    return () => { live = false; };
  }, [text]);

  if (!src) return <div className="qr-placeholder" style={{ width: size, height: size }} />;
  return (
    <figure className="qr-figure">
      <img src={src} alt={`QR code for ${text}`} width={size} height={size} className="qr-img" />
      {showDownload ? (
        <a href={src} download={fileName.current} className="qr-download">
          Download PNG
        </a>
      ) : null}
    </figure>
  );
}
