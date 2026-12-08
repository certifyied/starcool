import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BlogFeed } from "@/components/BlogEmbed";

export const metadata = {
  title: "AC Repair & Home Appliance Maintenance Blog | Star Cool",
  description: "Read expert guides on AC repair in Kochi, AC maintenance, refrigerator troubleshooting, washing machine care, and microwave oven servicing from Star Cool.",
  keywords: [
    "AC maintenance service in Kochi",
    "home AC service in Kochi",
    "refrigerator repair in Kochi",
    "Microwave Oven Service in Kochi",
    "appliance maintenance guides Kochi"
  ],
  alternates: {
    canonical: "https://starcoolkochi.com/blog",
  },
  openGraph: {
    title: "AC Repair & Home Appliance Maintenance Blog | Star Cool",
    description: "Read expert guides on AC repair in Kochi, AC maintenance, refrigerator troubleshooting, washing machine care, and microwave oven servicing from Star Cool.",
    url: "https://starcoolkochi.com/blog",
    siteName: "Star Cool Kochi",
    images: [
      {
        url: "/logo-icon-blue.png",
        width: 512,
        height: 512,
        alt: "Star Cool Appliance Blog",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AC Repair & Home Appliance Maintenance Blog | Star Cool",
    description: "Read expert guides on AC repair in Kochi, AC maintenance, refrigerator troubleshooting, washing machine care, and microwave oven servicing from Star Cool.",
    images: ["/logo-icon-blue.png"],
  },
};

export default function BlogPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": "https://starcoolkochi.com/blog#blog",
        "url": "https://starcoolkochi.com/blog",
        "name": "AC Repair & Home Appliance Maintenance Blog | Star Cool",
        "description": "Read expert guides on AC repair in Kochi, AC maintenance, refrigerator troubleshooting, washing machine care, and microwave oven servicing from Star Cool.",
        "publisher": {
          "@type": "LocalBusiness",
          "name": "Star Cool Kochi",
          "url": "https://starcoolkochi.com"
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://starcoolkochi.com/blog#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://starcoolkochi.com"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Blog",
            "item": "https://starcoolkochi.com/blog"
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main style={{ minHeight: "80vh", paddingBottom: "70px" }}>
        {/* Breadcrumb section */}
        <div className="breadcrumb-nav">
          <div className="container">
            <nav aria-label="Breadcrumb" className="breadcrumbs-list">
              <Link href="/">Home</Link>
              <span className="separator">/</span>
              <span className="current">Blog</span>
            </nav>
          </div>
        </div>

        <div className="container" style={{ maxWidth: "1200px", padding: "60px 24px 30px" }}>
          <div className="section-header" style={{ textAlign: "center", marginBottom: "48px" }}>
            <span className="subtitle font-bold text-teal">Guides & Diagnostic Insights</span>
            <h1 style={{ fontSize: "2.4rem", fontWeight: "800", color: "#0b192c", margin: "14px 0" }}>
              AC Repair & Home Appliance Maintenance Blog
            </h1>
            <p style={{ maxWidth: "750px", margin: "0 auto", color: "#4b5563", fontSize: "1.08rem", lineHeight: "1.7" }}>
              Read expert guides on AC repair in Kochi, AC maintenance, refrigerator troubleshooting, washing machine care, and microwave oven servicing from Star Cool.
            </p>
          </div>

          {/* Certifyied SEO Blog Grid */}
          <div style={{ marginBottom: "60px" }}>
            <BlogFeed projectId="17a41d82-d567-4fa8-a9a7-b1397d471e83" limit={9} />
          </div>

          {/* Emergency / Immediate Assistance Banner */}
          <div style={{ background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)", borderRadius: "18px", padding: "40px", color: "#ffffff", textAlign: "center" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "12px" }}>Need Immediate Appliance Assistance in Kochi?</h2>
            <p style={{ maxWidth: "600px", margin: "0 auto 24px", color: "rgba(255,255,255,0.9)", fontSize: "1.05rem" }}>
              Our mobile technicians arrive within 90 minutes anywhere in Kochi & Edappally.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
              <Link href="/complaint-register" className="btn btn-primary" style={{ backgroundColor: "#ffffff", color: "#0284c7" }}>
                Register Online
              </Link>
              <a href="tel:+918086301409" className="btn btn-secondary" style={{ borderColor: "#ffffff", color: "#ffffff" }}>
                <i className="fa-solid fa-phone"></i> Direct Call: +91 80863 01409
              </a>
              <a 
                href="https://wa.me/918590225627" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn" 
                style={{ backgroundColor: "#25d366", color: "#ffffff" }}
              >
                <i className="fa-brands fa-whatsapp"></i> WhatsApp: +91 85902 25627
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
