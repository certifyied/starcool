
"use client";

import { useEffect, useState } from "react";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps?cid=12281689825944328847";

const WRITE_REVIEW_URL =
  "https://g.page/r/CY_a8FTTU3GqECE/review";

function StarRating({ rating = 5 }) {
  return (
    <div
      className="review-stars"
      aria-label={`${rating} out of 5 stars`}
    >
      {"★".repeat(rating)}
      {"☆".repeat(Math.max(0, 5 - rating))}
    </div>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      } catch (err) {
        console.error("Reviews loading error:", err);
        setError("Unable to load customer reviews. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, []);

  return (
    <main className="reviews-page">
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

          <div className="reviews-summary">
            <div className="summary-icon">★</div>

            <div>
              <strong>Google Customer Rating</strong>

              <div className="summary-rating">
                <span className="summary-score">
                  {business?.rating?.toFixed(1) || "5.0"}
                </span>

                <span className="summary-stars">★★★★★</span>
              </div>

              <p>
                {business?.reviews ?? reviews.length} Google reviews
                {" · "}
                Real customer experiences
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="reviews-list-section">
        <div className="reviews-container">
          <div className="reviews-section-heading">
            <div>
              <span className="reviews-eyebrow">
                WHAT CUSTOMERS SAY
              </span>

              <h2>Customer Reviews</h2>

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
              <div className="reviews-count">
                Showing {reviews.length} Google reviews
              </div>

              <div className="reviews-grid">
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
                    <article
                      className="review-card"
                      key={review.review_id}
                    >
                      <div className="review-card-top">
                        <div className="review-customer">
                          {review.user?.thumbnail ? (
                            <img
                              src={review.user.thumbnail}
                              alt={`${name} profile`}
                              className="review-avatar"
                              referrerPolicy="no-referrer"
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

                        <span className="google-g">G</span>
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
                          {"★".repeat(rating)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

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

      <style jsx>{`
        .reviews-page {
          background: #ffffff;
          color: #0a2540;
        }

        .reviews-container {
          width: min(1160px, 90%);
          margin: 0 auto;
        }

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

        .reviews-count {
          margin-bottom: 18px;
          color: #718096;
          font-size: 13px;
          font-weight: 600;
        }

        .reviews-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .review-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 25px;
          border: 1px solid #e5edf5;
          border-radius: 14px;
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

          .reviews-list-section {
            padding: 55px 0;
          }

          .reviews-section-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .reviews-grid {
            grid-template-columns: 1fr;
          }

          .review-card {
            padding: 21px;
          }

          .reviews-bottom-cta {
            margin-top: 50px;
            padding: 40px 20px;
          }
        }
      `}</style>
    </main>
  );
}
