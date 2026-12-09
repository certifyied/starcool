
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Navbar from "@/components/Navbar";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps?cid=12281689825944328847";

const WRITE_REVIEW_URL =
  "https://g.page/r/CY_a8FTTU3GqECE/review";

const SLIDE_INTERVAL = 4000;

function StarRating({ rating = 5 }) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div
      className="review-stars"
      aria-label={`${safeRating} out of 5 stars`}
    >
      {"★".repeat(safeRating)}
      {"☆".repeat(5 - safeRating)}
    </div>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentSlide, setCurrentSlide] = useState(0);
  const [visibleSlides, setVisibleSlides] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  const sliderRef = useRef(null);
  const touchStartX = useRef(null);

  // Fetch Google reviews from Supabase API
  useEffect(() => {
    async function fetchReviews() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/reviews", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load Google reviews.");
        }

        const data = await response.json();

        setReviews(data.reviews || []);
        setBusiness(data.business || null);
        setCurrentSlide(0);
      } catch (err) {
        console.error("Reviews loading error:", err);
        setError(
          "Unable to load customer reviews. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, []);

  // Responsive number of visible testimonials
  useEffect(() => {
    function updateVisibleSlides() {
      if (window.innerWidth <= 600) {
        setVisibleSlides(1);
      } else if (window.innerWidth <= 900) {
        setVisibleSlides(2);
      } else {
        setVisibleSlides(3);
      }
    }

    updateVisibleSlides();

    window.addEventListener("resize", updateVisibleSlides);

    return () => {
      window.removeEventListener("resize", updateVisibleSlides);
    };
  }, []);

  const maxSlide = Math.max(0, reviews.length - visibleSlides);

  // Keep slide position valid when screen size or review count changes
  useEffect(() => {
    setCurrentSlide((previous) =>
      Math.min(previous, maxSlide)
    );
  }, [maxSlide]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((previous) =>
      previous >= maxSlide ? 0 : previous + 1
    );
  }, [maxSlide]);

  const previousSlide = useCallback(() => {
    setCurrentSlide((previous) =>
      previous <= 0 ? maxSlide : previous - 1
    );
  }, [maxSlide]);

  // Automatically slide every 4 seconds
  useEffect(() => {
    if (
      loading ||
      error ||
      isPaused ||
      reviews.length <= visibleSlides
    ) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentSlide((previous) =>
        previous >= maxSlide ? 0 : previous + 1
      );
    }, SLIDE_INTERVAL);

    return () => clearInterval(interval);
  }, [
    loading,
    error,
    isPaused,
    reviews.length,
    visibleSlides,
    maxSlide,
  ]);

  // Pause autoplay when the section is outside the viewport
  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPaused(!entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(slider);

    return () => observer.disconnect();
  }, []);

  // Swipe support for mobile
  function handleTouchStart(event) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return;

    const difference =
      touchStartX.current - event.changedTouches[0].clientX;

    if (Math.abs(difference) > 45) {
      if (difference > 0) {
        nextSlide();
      } else {
        previousSlide();
      }
    }

    touchStartX.current = null;
  }

  return (
    <>
      {/* EXISTING WEBSITE NAVBAR */}
      <Navbar />

      <main className="reviews-page">

        {/* HERO SECTION */}
        <section className="reviews-hero">
          <div className="reviews-container">

            <div className="reviews-breadcrumb">
              <a href="/">Home</a>
              <span>/</span>
              <span>Customer Reviews</span>
            </div>

            <div className="reviews-hero-content">
              <span className="reviews-eyebrow">
                CUSTOMER FEEDBACK
              </span>

              <h1>
                Real Experiences.
                <br />
                <span>Trusted Service.</span>
              </h1>

              <p>
                Every customer experience matters to us. Read genuine
                feedback from customers who trusted Star Cool for their
                home appliance repair and maintenance services.
              </p>

              <div className="reviews-hero-actions">
                <a
                  href={WRITE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reviews-primary-btn"
                >
                  Write a Review ↗
                </a>

                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reviews-secondary-btn"
                >
                  View on Google
                </a>
              </div>
            </div>

            {/* <div className="reviews-summary">
              <div className="summary-icon">★</div>

              <div>
                <strong>Google Customer Rating</strong>

                <div className="summary-rating">
                  <span className="summary-score">
                    {Number(business?.rating ?? 5).toFixed(1)}
                  </span>

                  <span className="summary-stars">★★★★★</span>
                </div>

                <p>
                  {business?.reviews ?? reviews.length} Google reviews
                  {" · "}
                  Real customer experiences
                </p>
              </div>
            </div> */}

          </div>
        </section>

        {/* TESTIMONIAL SLIDER */}
        <section className="reviews-list-section">
          <div className="reviews-container">

            <div className="reviews-section-heading">
              <div>
                <span className="reviews-eyebrow">
                  WHAT CUSTOMERS SAY
                </span>

                <h2>What Our Customers Say</h2>

                <p>
                  Genuine feedback shared by customers on our Google
                  Business Profile.
                </p>
              </div>

              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="google-profile-link"
              >
                Google Business Profile ↗
              </a>
            </div>

            {loading && (
              <div className="reviews-message">
                <div className="reviews-loader"></div>
                <p>Loading genuine Google reviews...</p>
              </div>
            )}

            {!loading && error && (
              <div className="reviews-message reviews-error">
                <p>{error}</p>

                <button
                  onClick={() => window.location.reload()}
                  className="reviews-retry-btn"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && reviews.length === 0 && (
              <div className="reviews-message">
                <p>No customer reviews are available right now.</p>
              </div>
            )}

            {!loading && !error && reviews.length > 0 && (
              <>
                <div className="reviews-slider-top">
                  <span className="reviews-count">
                    Showing {reviews.length} Google reviews
                  </span>

                  {reviews.length > visibleSlides && (
                    <div className="slider-controls">
                      <button
                        type="button"
                        className="slider-arrow"
                        onClick={previousSlide}
                        aria-label="Previous testimonials"
                      >
                        &#8592;
                      </button>

                      <button
                        type="button"
                        className="slider-arrow"
                        onClick={nextSlide}
                        aria-label="Next testimonials"
                      >
                        &#8594;
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className="testimonial-slider"
                  ref={sliderRef}
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                  onFocusCapture={() => setIsPaused(true)}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setIsPaused(false);
                    }
                  }}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  onTouchCancel={() => {
                    touchStartX.current = null;
                  }}
                >
                  <div
                    className="testimonial-track"
                    style={{
                      "--visible-slides": visibleSlides,
                      transform: `translateX(calc(${currentSlide} * -1 * (100% / ${visibleSlides})))`,
                    }}
                  >
                    {reviews.map((review) => {
                      const name = review.user?.name || "Google User";
                      const rating = Number(review.rating) || 0;

                      const details = review.user
                        ? `${review.user.reviews ?? 0} reviews${
                            review.user.photos
                              ? ` · ${review.user.photos} photos`
                              : ""
                          }`
                        : "Google customer";

                      const extra = review.rating_details || {};

                      return (
                        <div
                          className="testimonial-slide"
                          key={review.review_id}
                        >
                          <article className="review-card">

                            <div className="review-card-top">
                              <div className="review-customer">

                                {review.user?.thumbnail ? (
                                  <img
                                    src={review.user.thumbnail}
                                    alt={`${name} profile`}
                                    className="review-avatar"
                                    referrerPolicy="no-referrer"
                                    loading="lazy"
                                  />
                                ) : (
                                  <div className="review-avatar review-avatar-fallback">
                                    {name.charAt(0).toUpperCase()}
                                  </div>
                                )}

                                <div className="review-customer-info">
                                  <h3>{name}</h3>
                                  <p>{details}</p>
                                </div>
                              </div>

                              <span
                                className="google-g"
                                aria-label="Google review"
                              >
                                G
                              </span>
                            </div>

                            <div className="review-rating-row">
                              <StarRating rating={rating} />

                              <span className="review-date">
                                {review.date || ""}
                              </span>
                            </div>

                            <p className="review-comment">
                              {review.text ||
                                "Rated on Google without written feedback."}
                            </p>

                            {(extra.price_assessment ||
                              extra.price ||
                              extra.response_time ||
                              extra.repair_wait_time) && (
                              <div className="review-extra">

                                {extra.price_assessment && (
                                  <span>
                                    <strong>Price assessment:</strong>{" "}
                                    {extra.price_assessment}
                                  </span>
                                )}

                                {extra.price && (
                                  <span>
                                    <strong>Price:</strong> {extra.price}
                                  </span>
                                )}

                                {extra.response_time && (
                                  <span>
                                    <strong>Response time:</strong>{" "}
                                    {extra.response_time}
                                  </span>
                                )}

                                {extra.repair_wait_time && (
                                  <span>
                                    <strong>Repair wait time:</strong>{" "}
                                    {extra.repair_wait_time}
                                  </span>
                                )}

                              </div>
                            )}

                            <div className="review-card-footer">
                              {review.link ? (
                                <a
                                  href={review.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  View on Google ↗
                                </a>
                              ) : (
                                <span>Google Review</span>
                              )}

                              <span className="review-footer-stars">
                                {"★".repeat(
                                  Math.max(0, Math.min(5, rating))
                                )}
                              </span>
                            </div>

                          </article>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* PAGINATION DOTS */}
                {maxSlide > 0 && (
                  <div
                    className="slider-pagination"
                    aria-label="Testimonial slide navigation"
                  >
                    {Array.from(
                      { length: maxSlide + 1 },
                      (_, index) => (
                        <button
                          key={index}
                          type="button"
                          className={`slider-dot ${
                            currentSlide === index ? "active" : ""
                          }`}
                          onClick={() => setCurrentSlide(index)}
                          aria-label={`Go to testimonial slide ${index + 1}`}
                          aria-current={
                            currentSlide === index ? "true" : undefined
                          }
                        />
                      )
                    )}
                  </div>
                )}

                <div className="slider-auto-info">
                  <span className="auto-indicator"></span>
                  Automatically showing customer reviews
                </div>
              </>
            )}

            {/* BOTTOM CTA */}
            <div className="reviews-bottom-cta">
              <span className="reviews-eyebrow">
                YOUR FEEDBACK MATTERS
              </span>

              <h2>Have you experienced our service?</h2>

              <p>
                We appreciate every customer who takes the time to share
                their experience. Your feedback helps us improve.
              </p>

              <a
                href={WRITE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="reviews-primary-btn"
              >
                Share Your Experience ↗
              </a>
            </div>

          </div>
        </section>

        {/* STYLES */}
        <style jsx>{`

          .reviews-page {
            background: #ffffff;
            color: #0a2540;
          }

          .reviews-container {
            width: min(1160px, 90%);
            margin: 0 auto;
          }

          /* HERO */

          .reviews-hero {
            padding: 35px 0 65px;
            background: linear-gradient(135deg, #f0f7ff, #ffffff);
          }

          .reviews-breadcrumb {
            display: flex;
            gap: 10px;
            align-items: center;
            color: #718096;
            font-size: 13px;
            margin-bottom: 65px;
          }

          .reviews-breadcrumb a {
            color: #0284c7;
            text-decoration: none;
          }

          .reviews-hero-content {
            max-width: 760px;
          }

          .reviews-eyebrow {
            color: #0284c7;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 2px;
          }

          .reviews-hero h1 {
            font-size: clamp(38px, 6vw, 66px);
            line-height: 1.12;
            letter-spacing: -2px;
            margin: 18px 0;
            font-weight: 800;
          }

          .reviews-hero h1 span {
            color: #0284c7;
          }

          .reviews-hero-content > p {
            max-width: 650px;
            color: #526579;
            font-size: 16px;
            line-height: 1.8;
          }

          .reviews-hero-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            margin-top: 28px;
          }

          .reviews-primary-btn,
          .reviews-secondary-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 14px 22px;
            border-radius: 9px;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            transition: 0.2s ease;
          }

          .reviews-primary-btn {
            background: #0284c7;
            color: white;
            box-shadow: 0 7px 18px rgba(2, 132, 199, 0.18);
          }

          .reviews-primary-btn:hover {
            background: #0369a1;
            transform: translateY(-2px);
          }

          .reviews-secondary-btn {
            color: #0369a1;
            border: 1px solid #cbdff0;
            background: white;
          }

          .reviews-secondary-btn:hover {
            background: #eaf5ff;
          }

          /* SUMMARY */

          .reviews-summary {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-top: 55px;
            padding: 20px 24px;
            max-width: 510px;
            background: white;
            border: 1px solid #e2edf7;
            border-radius: 12px;
            box-shadow: 0 5px 20px rgba(15, 45, 75, 0.035);
          }

          .summary-icon {
            display: grid;
            place-items: center;
            width: 45px;
            height: 45px;
            flex-shrink: 0;
            border-radius: 50%;
            background: #fff5d6;
            color: #e5a000;
            font-size: 25px;
          }

          .reviews-summary strong {
            font-size: 15px;
          }

          .summary-rating {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-top: 5px;
          }

          .summary-score {
            font-size: 24px;
            font-weight: 800;
          }

          .summary-stars {
            color: #f5ad24;
            letter-spacing: 2px;
          }

          .reviews-summary p {
            margin: 5px 0 0;
            color: #718096;
            font-size: 13px;
            line-height: 1.5;
          }

          /* REVIEWS SECTION */

          .reviews-list-section {
            padding: 75px 0;
          }

          .reviews-section-heading {
            display: flex;
            align-items: end;
            justify-content: space-between;
            gap: 20px;
            margin-bottom: 32px;
          }

          .reviews-section-heading h2,
          .reviews-bottom-cta h2 {
            font-size: clamp(27px, 4vw, 38px);
            margin: 10px 0;
            letter-spacing: -1px;
          }

          .reviews-section-heading p,
          .reviews-bottom-cta p {
            color: #64748b;
            line-height: 1.7;
            font-size: 14px;
          }

          .google-profile-link {
            color: #0284c7;
            font-weight: 700;
            font-size: 13px;
            text-decoration: none;
            white-space: nowrap;
          }

          /* SLIDER */

          .reviews-slider-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            margin-bottom: 16px;
          }

          .reviews-count {
            color: #718096;
            font-size: 13px;
            font-weight: 600;
          }

          .slider-controls {
            display: flex;
            gap: 10px;
          }

          .slider-arrow {
            width: 42px;
            height: 42px;
            display: grid;
            place-items: center;
            border: 1px solid #dbe5ef;
            border-radius: 50%;
            background: #ffffff;
            color: #0284c7;
            font-size: 20px;
            cursor: pointer;
            transition: 0.2s ease;
          }

          .slider-arrow:hover {
            background: #0284c7;
            border-color: #0284c7;
            color: white;
            transform: translateY(-2px);
          }

          .testimonial-slider {
            width: 100%;
            overflow: hidden;
            background: #ffffff;
            border: 1px solid #e5edf5;
            box-shadow: 0 0 30px 0 rgba(4, 34, 69, 0.035);
            border-radius: 12px;
            padding: 25px 0;
            touch-action: pan-y;
          }

          .testimonial-track {
            display: flex;
            align-items: stretch;
            transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
            will-change: transform;
          }

          .testimonial-slide {
            flex: 0 0 calc(100% / var(--visible-slides));
            min-width: 0;
            padding: 0 12px;
            display: flex;
          }

          /* REVIEW CARDS */

          .review-card {
            display: flex;
            flex-direction: column;
            width: 100%;
            min-width: 0;
            padding: 25px;
            border: 1px solid #e5edf5;
            border-radius: 12px;
            background: #ffffff;
            box-shadow: 0 5px 20px rgba(15, 45, 75, 0.035);
            transition: 0.2s ease;
          }

          .review-card:hover {
            border-color: #b9dff5;
            box-shadow: 0 10px 28px rgba(15, 45, 75, 0.08);
            transform: translateY(-3px);
          }

          .review-card-top,
          .review-customer,
          .review-rating-row,
          .review-card-footer {
            display: flex;
            align-items: center;
          }

          .review-card-top {
            justify-content: space-between;
          }

          .review-customer {
            gap: 12px;
            min-width: 0;
          }

          .review-avatar {
            width: 46px;
            height: 46px;
            border-radius: 50%;
            object-fit: cover;
            flex-shrink: 0;
            background: #e8f3fc;
          }

          .review-avatar-fallback {
            display: grid;
            place-items: center;
            color: #0369a1;
            font-size: 18px;
            font-weight: 800;
          }

          .review-customer-info {
            min-width: 0;
          }

          .review-customer-info h3 {
            margin: 0;
            font-size: 15px;
            font-weight: 750;
            color: #0a2540;
            overflow-wrap: anywhere;
          }

          .review-customer-info p {
            margin: 5px 0 0;
            font-size: 12px;
            color: #8795a6;
          }

          .google-g {
            font-size: 22px;
            font-weight: 800;
            color: #4285f4;
            flex-shrink: 0;
          }

          .review-rating-row {
            flex-wrap: wrap;
            gap: 12px;
            margin-top: 20px;
          }

          .review-stars,
          .review-footer-stars {
            color: #f5ad24;
            letter-spacing: 2px;
            font-size: 18px;
          }

          .review-date {
            font-size: 12px;
            color: #8795a6;
          }

          .review-comment {
            flex: 1;
            color: #40546a;
            font-size: 14px;
            line-height: 1.85;
            margin: 17px 0;
            white-space: pre-line;
            overflow-wrap: anywhere;
          }

          .review-extra {
            display: flex;
            flex-direction: column;
            gap: 8px;
            padding: 13px 14px;
            background: #f5f9fd;
            border-radius: 9px;
            color: #526579;
            font-size: 12px;
            line-height: 1.5;
          }

          .review-extra strong {
            color: #0a2540;
          }

          .review-card-footer {
            justify-content: space-between;
            gap: 10px;
            margin-top: 19px;
            padding-top: 14px;
            border-top: 1px solid #edf1f5;
          }

          .review-card-footer > span:first-child,
          .review-card-footer a {
            color: #0284c7;
            font-size: 11px;
            font-weight: 650;
            text-decoration: none;
          }

          .review-card-footer a:hover {
            text-decoration: underline;
          }

          .review-footer-stars {
            font-size: 13px;
            flex-shrink: 0;
          }

          /* PAGINATION */

          .slider-pagination {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            margin-top: 25px;
          }

          .slider-dot {
            width: 9px;
            height: 9px;
            padding: 0;
            border: none;
            border-radius: 20px;
            background: #cbd5e1;
            cursor: pointer;
            transition: width 0.3s ease, background 0.3s ease;
          }

          .slider-dot.active {
            width: 28px;
            background: #0284c7;
          }

          .slider-dot:focus-visible,
          .slider-arrow:focus-visible {
            outline: 3px solid #7dd3fc;
            outline-offset: 3px;
          }

          .slider-auto-info {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            margin-top: 15px;
            color: #94a3b8;
            font-size: 11px;
          }

          .auto-indicator {
            width: 7px;
            height: 7px;
            background: #16a34a;
            border-radius: 50%;
            animation: auto-pulse 1.8s infinite;
          }

          @keyframes auto-pulse {
            50% {
              opacity: 0.4;
            }
          }

          /* LOADING AND ERROR */

          .reviews-message {
            text-align: center;
            padding: 55px 20px;
            border: 1px solid #e5edf5;
            border-radius: 14px;
            color: #64748b;
            background: #ffffff;
          }

          .reviews-loader {
            width: 34px;
            height: 34px;
            margin: 0 auto 15px;
            border: 3px solid #dbeafe;
            border-top-color: #0284c7;
            border-radius: 50%;
            animation: reviews-spin 0.8s linear infinite;
          }

          @keyframes reviews-spin {
            to {
              transform: rotate(360deg);
            }
          }

          .reviews-error {
            color: #b91c1c;
          }

          .reviews-retry-btn {
            margin-top: 12px;
            padding: 10px 18px;
            border: none;
            border-radius: 8px;
            background: #0284c7;
            color: white;
            font-weight: 700;
            cursor: pointer;
          }

          /* BOTTOM CTA */

          .reviews-bottom-cta {
            text-align: center;
            margin-top: 75px;
            padding: 55px 25px;
            background: #f0f7ff;
            border-radius: 18px;
          }

          .reviews-bottom-cta p {
            max-width: 570px;
            margin: 0 auto 25px;
          }

          /* TABLET AND MOBILE */

          @media (max-width: 900px) {
            .reviews-list-section {
              padding: 60px 0;
            }

            .review-card {
              padding: 21px;
            }
          }

          @media (max-width: 700px) {
            .reviews-hero {
              padding: 25px 0 45px;
            }

            .reviews-breadcrumb {
              margin-bottom: 45px;
            }

            .reviews-hero h1 {
              letter-spacing: -1px;
            }

            .reviews-summary {
              margin-top: 38px;
            }

            .reviews-section-heading {
              align-items: flex-start;
              flex-direction: column;
            }

            .reviews-bottom-cta {
              margin-top: 50px;
              padding: 40px 20px;
            }
          }

          @media (max-width: 600px) {
            .testimonial-slider {
              padding: 15px 0;
            }

            .testimonial-slide {
              padding: 0 10px;
            }

            .review-card {
              padding: 22px;
            }

            .reviews-slider-top {
              align-items: center;
            }

            .slider-arrow {
              width: 38px;
              height: 38px;
            }
          }

          /* ACCESSIBILITY */

          @media (prefers-reduced-motion: reduce) {
            .testimonial-track {
              transition: none;
            }

            .auto-indicator {
              animation: none;
            }

            .review-card,
            .slider-arrow,
            .slider-dot {
              transition: none;
            }
          }

/* ===== Reviews Page: Improved Sizing & Spacing ===== */

.reviews-container {
  width: min(1240px, 92%);
  margin-left: auto;
  margin-right: auto;
}

.reviews-hero {
  padding-top: 75px;
  padding-bottom: 75px;
}

.reviews-hero h1 {
  font-size: clamp(42px, 5.5vw, 70px);
  line-height: 1.12;
  letter-spacing: -1.5px;
}

.reviews-hero p {
  font-size: 18px;
  line-height: 1.8;
}

.reviews-grid {
  gap: 26px;
  margin-top: 32px;
}

.review-card {
  padding: 30px;
  min-height: 250px;
  border-radius: 14px;
}

.review-card p {
  font-size: 16px;
  line-height: 1.85;
}

.reviews-page h2 {
  font-size: clamp(30px, 3.5vw, 42px);
  line-height: 1.25;
}

.reviews-page {
  font-size: 16px;
}

@media (max-width: 768px) {
  .reviews-container {
    width: 92%;
  }

  .reviews-hero {
    padding-top: 55px;
    padding-bottom: 55px;
  }

  .reviews-hero h1 {
    font-size: 40px;
  }

  .reviews-hero p {
    font-size: 16px;
  }

  .review-card {
    padding: 23px;
    min-height: auto;
  }

  .review-card p {
    font-size: 15px;
  }
}


        `}</style>
      </main>
    </>
  );
}
