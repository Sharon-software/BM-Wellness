import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const businessWhatsApp = "27722184787";
const businessEmail = "beautymatimu2@gmail.com";

function whatsappLink(message) {
  return `https://wa.me/${businessWhatsApp}?text=${encodeURIComponent(message)}`;
}

function WhatsAppIcon({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 32 32"
      fill="currentColor"
    >
      <path d="M16.04 3.2A12.69 12.69 0 0 0 5.2 22.49L3.5 28.7l6.36-1.67A12.68 12.68 0 1 0 16.04 3.2Zm0 23.2c-1.9 0-3.77-.5-5.4-1.46l-.39-.23-3.77.99 1.01-3.67-.25-.39a10.46 10.46 0 1 1 8.8 4.76Zm5.74-7.84c-.31-.15-1.83-.9-2.11-1-.28-.11-.49-.16-.7.16-.21.31-.8 1-.98 1.2-.18.21-.36.24-.67.08-.31-.15-1.31-.48-2.5-1.52-.93-.82-1.56-1.83-1.74-2.14-.18-.31-.02-.48.14-.63.14-.13.31-.36.46-.54.16-.18.21-.31.31-.52.11-.21.06-.39-.02-.54-.08-.16-.7-1.69-.96-2.31-.25-.6-.51-.52-.7-.53h-.59c-.2 0-.54.08-.82.39-.28.31-1.08 1.05-1.08 2.58 0 1.52 1.11 2.99 1.26 3.19.16.21 2.18 3.33 5.28 4.67.74.32 1.31.52 1.75.66.74.23 1.41.2 1.94.12.59-.09 1.83-.75 2.08-1.47.26-.72.26-1.34.18-1.47-.08-.13-.28-.21-.59-.36Z" />
    </svg>
  );
}

function EmailIcon({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m4 6 8 7 8-7" />
    </svg>
  );
}

const packages = [
  {
    number: "01",
    name: "Starter",
    description: "A thoughtful first step towards a more well workplace.",
    inclusion: "Package inclusions shared on enquiry",
    price: "Price on request",
  },
  {
    number: "02",
    name: "Team",
    description: "A little more support, shaped around your people.",
    inclusion: "Package inclusions shared on enquiry",
    price: "Price on request",
    featured: true,
  },
  {
    number: "03",
    name: "Company",
    description: "A custom programme designed around your company.",
    inclusion: "A tailored programme for your workplace",
    price: "Price on request",
  },
];

const individualServices = [
  {
    name: "Service 1",
    description: "One-to-one support shaped around what you need today.",
  },
  {
    name: "Service 2",
    description: "Practical tools for bringing more balance into everyday life.",
  },
  {
    name: "Service 3",
    description: "A personal space to pause, reflect and reconnect with yourself.",
  },
];

const approvedTestimonials = [];

function BrandLogo() {
  return (
    <>
      <img className="brand-logo-mark" src="/bm-wellness-mark.png" alt="" />
      <span className="brand-logo-copy">
        <span className="brand-logo-name">BM Wellness &amp; Support Services</span>
        <span className="brand-logo-tagline">
          Empowering lives through psychosocial support
        </span>
      </span>
    </>
  );
}

function App() {
  const currentPage = new URLSearchParams(window.location.search).get("page");
  const showLandingPage = currentPage !== "company" && currentPage !== "yourself";
  const [reviewRating, setReviewRating] = React.useState(0);
  const [reviewText, setReviewText] = React.useState("");

  function handleReviewSubmit(event) {
    event.preventDefault();
    const message = [
      "Hello, I would like to share feedback about BM Wellness.",
      `Rating: ${reviewRating}/5 stars`,
      `Review: ${reviewText.trim()}`,
    ].join("\n\n");
    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="BM Wellness home">
          <BrandLogo />
        </a>
        <a className="header-link" href="#contact">
          Contact us <span aria-hidden="true">↗</span>
        </a>
      </header>

      <main>
        {showLandingPage && (
          <>
            <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> A LITTLE MORE WELL-BEING</p>
            <h1>Create time to care for your health and wellbeing.</h1>
            <p className="hero-description">
              A calmer, more considered approach to wellness — for your
              workplace and for you.
            </p>
            <a className="text-link" href="#options">
              Explore your options <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-art">
            <img
              className="hero-image"
              src="/bm-wellness-center.png"
              alt="BM Wellness logo showing people surrounded by leaves"
            />
            <p className="hero-caption">
              Empowering lives through psychosocial support
            </p>
          </div>
          <span className="hero-index">WELLNESS, YOUR WAY&nbsp; </span>
            </section>

            <section className="options-section" id="options">
          <div className="section-heading">
            <p className="eyebrow">HOW CAN WE HELP?</p>
            <h2>Wellness that meets<br className="desktop-break" /> you <em>where you are.</em></h2>
          </div>
          <div className="option-list">
            <a className="option-card company-option" href="/?page=company">
              <span className="option-number">01 / FOR WORK</span>
              <span className="option-title">For Company</span>
              <span className="option-description">Bring a little more well-being to your workplace.</span>
              <span className="option-arrow" aria-hidden="true">↗</span>
            </a>
            <a
              className="option-card self-option"
              href="/?page=yourself"
            >
              <span className="option-number">02 / FOR YOU</span>
              <span className="option-title">For Yourself</span>
              <span className="option-description">Make a little room for your own well-being.</span>
              <span className="option-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
            </section>
          </>
        )}

        {currentPage === "company" && <section className="company-section" id="company">
          <div className="company-intro">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> FOR YOUR WORKPLACE</p>
              <h2>A healthier workplace<br />starts <em>with people.</em></h2>
            </div>
            <p className="company-lede">
              Explore a starting point for your team. We’ll share the package
              inclusions and pricing when you get in touch.
            </p>
          </div>

          <div className="package-grid">
            {packages.map((item) => (
              <article
                className={`package-card${item.featured ? " package-featured" : ""}`}
                key={item.name}
              >
                <div className="package-topline">
                  <span>{item.number} / PACKAGE</span>
                  {item.featured && <span className="popular-tag">A GOOD PLACE TO START</span>}
                </div>
                <h3>{item.name}</h3>
                <p className="package-description">{item.description}</p>
                <div className="package-includes">
                  <span className="detail-label">WHAT'S INCLUDED</span>
                  <p>{item.inclusion}</p>
                </div>
                <div className="package-price">
                  <span className="detail-label">INVESTMENT</span>
                  <strong>{item.price}</strong>
                </div>
              </article>
            ))}
          </div>

          <a
            className="whatsapp-cta"
            href={whatsappLink("Hello, I would like to enquire about your services and book a session.")}
            target="_blank"
            rel="noreferrer"
            aria-label="Message the therapist on WhatsApp about a company wellness package"
          >
            <span className="whatsapp-icon-wrap"><WhatsAppIcon className="whatsapp-icon" /></span>
            <span className="whatsapp-copy">
              <strong>Let’s find the right fit.</strong>
              <span>Tell us a little about your team on WhatsApp.</span>
            </span>
            <span className="whatsapp-arrow" aria-hidden="true">↗</span>
          </a>
        </section>}

        {currentPage === "yourself" && <section className="yourself-section" id="yourself">
          <div className="yourself-intro">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> FOR YOURSELF</p>
              <h2>Make a little room<br />for <em>you.</em></h2>
            </div>
            <p className="yourself-lede">
              Explore individual wellness services and find a place to begin.
            </p>
          </div>

          <div className="service-grid">
            {individualServices.map((service, index) => (
              <article className="service-card" key={service.name}>
                <span className="service-number">0{index + 1} / FOR YOU</span>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <span className="service-decoration" aria-hidden="true">✳</span>
              </article>
            ))}
          </div>

          <a
            className="whatsapp-cta personal-whatsapp-cta"
            href={whatsappLink("Hello, I'd like to book a session for myself.")}
            target="_blank"
            rel="noreferrer"
            aria-label="Message the therapist on WhatsApp to book a session for yourself"
          >
            <span className="whatsapp-icon-wrap"><WhatsAppIcon className="whatsapp-icon" /></span>
            <span className="whatsapp-copy">
              <strong>Book a session for yourself.</strong>
              <span>Start a conversation with the therapist on WhatsApp.</span>
            </span>
            <span className="whatsapp-arrow" aria-hidden="true">↗</span>
          </a>
        </section>}

        <section className="testimonials-section" id="testimonials">
          <div className="testimonials-intro">
            <p className="eyebrow">TESTIMONIALS</p>
            <h2>Wellness, shared<br /><em>in the community.</em></h2>
          </div>
          <div className="testimonials-layout">
            <img
              className="testimonials-photo"
              src="/wellness-testimony.jpeg"
              alt="A BM Wellness community wellbeing session"
            />
            <div className="testimonials-content">
              <div className="approved-testimonials">
                {approvedTestimonials.length > 0 ? (
                  approvedTestimonials.map((testimonial, index) => (
                    <article className="approved-testimonial" key={`${testimonial.name}-${index}`}>
                      <p className="approved-rating" aria-label={`${testimonial.rating} out of 5 stars`}>
                        {"★".repeat(testimonial.rating)}
                      </p>
                      <blockquote>{testimonial.review}</blockquote>
                      <p className="approved-reviewer">{testimonial.name}</p>
                    </article>
                  ))
                ) : (
                  <p className="testimonials-empty">
                    No approved reviews yet. Be the first to share your experience.
                  </p>
                )}
              </div>
              <form className="review-form" onSubmit={handleReviewSubmit}>
                <h3>Leave a rating and review</h3>
                <fieldset className="review-rating">
                  <legend>Your rating</legend>
                  <div className="review-stars">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <label className="review-star" key={rating}>
                        <input
                          type="radio"
                          name="review-rating"
                          value={rating}
                          checked={reviewRating === rating}
                          onChange={() => setReviewRating(rating)}
                          required
                        />
                        <span aria-hidden="true">
                          {rating <= reviewRating ? "★" : "☆"}
                        </span>
                        <span className="visually-hidden">{rating} stars</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="review-label" htmlFor="review-text">
                  Your review
                </label>
                <textarea
                  id="review-text"
                  name="review"
                  value={reviewText}
                  onChange={(event) => setReviewText(event.target.value)}
                  rows="4"
                  maxLength="1000"
                  required
                />
                <button className="review-submit" type="submit">
                  Send review via WhatsApp
                </button>
                <p className="review-note">
                  Reviews are sent to BM Wellness for approval before being added here.
                </p>
              </form>
            </div>
          </div>
        </section>

        <section className="closing-section contact-section" id="contact">
          <h2>Contact us</h2>
          <div className="contact-links">
            <a
              className="contact-link whatsapp-contact-link"
              href={whatsappLink("Hello, I would like to enquire about your services and book a session.")}
              target="_blank"
              rel="noreferrer"
              aria-label="Contact BM Wellness on WhatsApp"
            >
              <WhatsAppIcon />
            </a>
            <a
              className="contact-link email-contact-link"
              href={`mailto:${businessEmail}`}
              aria-label="Email BM Wellness"
            >
              <EmailIcon />
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="/">
          <BrandLogo />
        </a>
        <span>Thoughtful wellness, for work and for life.</span>
        <span>© {new Date().getFullYear()} BM Wellness</span>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
