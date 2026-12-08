import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BlogReader } from "@/components/BlogEmbed";

export async function generateStaticParams() {
  try {
    const res = await fetch(
      "https://bloggfeature.certifyied.workers.dev/adminApiBlog/api/blogs/public?projectId=17a41d82-d567-4fa8-a9a7-b1397d471e83&limit=50",
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data.blogs && Array.isArray(data.blogs)) {
        return data.blogs.map((b) => ({
          slug: b.slug,
        }));
      }
    }
  } catch (error) {
    console.error("Failed to generate static params for blog slug:", error?.message || error);
  }
  return [];
}

export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const res = await fetch(
      `https://bloggfeature.certifyied.workers.dev/adminApiBlog/api/blogs/public/single?projectId=17a41d82-d567-4fa8-a9a7-b1397d471e83&id=${slug}`,
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data.blog) {
        return {
          title: `${data.blog.title} | Star Cool Kochi`,
          description: data.blog.subtitle || data.blog.title,
          alternates: {
            canonical: `https://starcoolkochi.com/blog/${slug}`,
          },
          openGraph: {
            title: data.blog.title,
            description: data.blog.subtitle || data.blog.title,
            url: `https://starcoolkochi.com/blog/${slug}`,
            siteName: "Star Cool Kochi",
            images: [
              {
                url: data.blog.main_image_url || "/logo-icon-blue.png",
                width: 1200,
                height: 630,
                alt: data.blog.title,
              },
            ],
            type: "article",
            publishedTime: data.blog.created_at,
          },
          twitter: {
            card: "summary_large_image",
            title: data.blog.title,
            description: data.blog.subtitle || data.blog.title,
            images: [data.blog.main_image_url || "/logo-icon-blue.png"],
          },
        };
      }
    }
  } catch (error) {
    console.error("Failed to fetch blog metadata:", error?.message || error);
  }

  const formattedTitle = slug
    ? slug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "Article";

  return {
    title: `${formattedTitle} | Star Cool Kochi`,
    description: "Read expert appliance repair and maintenance insights from Star Cool Kochi.",
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;

  return (
    <>
      <Navbar />

      <main style={{ minHeight: "80vh", paddingBottom: "70px", backgroundColor: "#f8fafc" }}>
        {/* Breadcrumb section */}
        <div className="breadcrumb-nav">
          <div className="container">
            <nav aria-label="Breadcrumb" className="breadcrumbs-list">
              <Link href="/">Home</Link>
              <span className="separator">/</span>
              <Link href="/blog">Blog</Link>
              <span className="separator">/</span>
              <span
                className="current"
                style={{
                  maxWidth: "260px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "inline-block",
                  verticalAlign: "bottom",
                }}
              >
                {slug ? slug.replace(/-/g, " ") : "Story"}
              </span>
            </nav>
          </div>
        </div>

        <div className="container" style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
          {/* Back to all articles link */}
          <div style={{ marginBottom: "24px" }}>
            <Link
              href="/blog"
              style={{
                color: "#0284c7",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                textDecoration: "none",
              }}
            >
              &larr; Back to all articles
            </Link>
          </div>

          {/* Certifyied SEO Blog Post Reader */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "32px 24px",
              boxShadow: "0 4px 25px rgba(0,0,0,0.04)",
              border: "1px solid rgba(0,0,0,0.05)",
              marginBottom: "48px",
            }}
          >
            <BlogReader projectId="17a41d82-d567-4fa8-a9a7-b1397d471e83" />
          </div>

          {/* Emergency / Immediate Assistance Banner */}
          <div
            style={{
              background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
              borderRadius: "18px",
              padding: "40px",
              color: "#ffffff",
              textAlign: "center",
            }}
          >
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", marginBottom: "12px" }}>
              Need Immediate Appliance Assistance in Kochi?
            </h2>
            <p
              style={{
                maxWidth: "600px",
                margin: "0 auto 24px",
                color: "rgba(255,255,255,0.9)",
                fontSize: "1.05rem",
              }}
            >
              Our mobile technicians arrive within 90 minutes anywhere in Kochi &amp; Edappally.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
              <Link
                href="/complaint-register"
                className="btn btn-primary"
                style={{ backgroundColor: "#ffffff", color: "#0284c7" }}
              >
                Register Online
              </Link>
              <a
                href="tel:+918086301409"
                className="btn btn-secondary"
                style={{ borderColor: "#ffffff", color: "#ffffff" }}
              >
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
