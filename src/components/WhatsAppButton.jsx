
"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function WhatsAppButton() {
  const pathname = usePathname() || "";

  const phoneNumber = "918590225627";
  const callNumber = "+918086301409";
  const email = "support@starcoolkochi.com";

  let message =
    "Hi Star Cool, I would like to enquire about home appliance repair service in Kochi.";

  if (pathname.startsWith("/services/")) {
    const slug = pathname.replace("/services/", "").replace(/\/$/, "");

    const formattedName = slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    message = `Hi Star Cool, I need ${formattedName} repair service in Kochi. Could you please share the details and availability?`;
  } else if (pathname === "/services") {
    message =
      "Hi Star Cool, I need appliance repair service in Kochi. Could you please assist me with the available services?";
  } else if (pathname === "/complaint-register") {
    message =
      "Hi Star Cool, I would like to register a repair complaint for my appliance.";
  }

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <>
      {/* <a
        href={`mailto:${email}`}
        className="whatsapp-float email-float"
        aria-label="Email Star Cool"
      >
        <i className="fa-solid fa-envelope whatsapp-icon" />
        <span className="whatsapp-tooltip">Email Star Cool</span>
      </a> */}

      <a
        href={`tel:${callNumber}`}
        className="whatsapp-float call-float"
        aria-label="Call Star Cool"
      >
        <i className="fa-solid fa-phone whatsapp-icon" />
        <span className="whatsapp-tooltip">Call Star Cool</span>
      </a>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
        aria-label="Chat on WhatsApp with Star Cool support"
      >
        <i className="fa-brands fa-whatsapp whatsapp-icon" />
        <span className="whatsapp-tooltip">Chat on WhatsApp</span>
      </a>
    </>
  );
}
