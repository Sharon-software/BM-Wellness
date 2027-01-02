import React from "react";
import { createRoot } from "react-dom/client";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase.js";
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
    name: "Essential care",
    audience: "For small teams",
    features: [
      "A quarterly wellness talk",
      "Confidential counselling referrals",
      "A set number of individual sessions",
      "Crisis support during office hours",
    ],
  },
  {
    number: "02",
    name: "Growth care",
    audience: "For growing organisations",
    features: [
      "Everything in Essential care",
      "Monthly workshops on stress, burnout, conflict, and financial wellbeing",
      "More counselling sessions, online or in person",
      "Manager guidance on supporting staff",
      "A quarterly report showing overall trends, without identifying individuals",
    ],
  },
  {
    number: "03",
    name: "Complete care",
    audience: "For large organisations",
    features: [
      "Everything in Growth care",
      "A dedicated wellness coordinator",
      "On-site counselling days",
      "Trauma debriefing after critical incidents",
      "An annual wellness day and needs assessment",
    ],
  },
];

const individualServices = [
  {
    name: "Social work services",
    items: [
      "Individual, family and couples counselling",
      "Trauma, crisis and grief support",
      "Child and youth support, including school programmes",
      "Substance use support and referrals",
      "Group work and community outreach",
      "Psychosocial assessments, reports and case management",
    ],
  },
  {
    name: "Therapy services",
    items: [
      "Individual therapy for stress, anxiety and low mood",
      "Couples and family therapy",
      "Child therapy, including play therapy",
      "Trauma-focused therapy",
      "Group therapy and support groups",
    ],
  },
];

const approvedTestimonials = [
  {
    name: "Sample review (preview)",
    rating: 5,
    review: "Supportive care made me feel heard.",
  },
];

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
  const [reviewWhatsAppConsent, setReviewWhatsAppConsent] = React.useState(false);
  const [firestoreTestimonials, setFirestoreTestimonials] = React.useState([]);
  const [reviewStatus, setReviewStatus] = React.useState("");
  const [reviewLoadError, setReviewLoadError] = React.useState("");
  const [isSubmittingReview, setIsSubmittingReview] = React.useState(false);
  const [contactChannel, setContactChannel] = React.useState("");
  const [treeAnimationActive, setTreeAnimationActive] = React.useState(false);
  const [treeAnimationRun, setTreeAnimationRun] = React.useState(0);
  const contactDialogRef = React.useRef(null);
  const treeSectionRef = React.useRef(null);

  React.useEffect(() => {
    const treeSection = treeSectionRef.current;
    if (!treeSection) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setTreeAnimationActive(true);
      return undefined;
    }

    let wasIntersecting = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isIntersecting = entry.isIntersecting;
        if (isIntersecting && !wasIntersecting) {
          setTreeAnimationRun((run) => run + 1);
        }
        wasIntersecting = isIntersecting;
        setTreeAnimationActive(isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(treeSection);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const approvedReviewsQuery = query(
      collection(db, "reviews"),
      where("approved", "==", true),
    );

    return onSnapshot(
      approvedReviewsQuery,
      (snapshot) => {
        const reviews = snapshot.docs
          .map((reviewDocument) => {
            const review = reviewDocument.data();
            const createdAt =
              review.createdAt && typeof review.createdAt.toMillis === "function"
                ? review.createdAt.toMillis()
                : 0;

            return {
              id: reviewDocument.id,
              name: review.name,
              rating: review.rating,
              review: review.review,
              createdAt,
            };
          })
          .filter(
            (review) =>
              typeof review.name === "string" &&
              Number.isInteger(review.rating) &&
              review.rating >= 1 &&
              review.rating <= 5 &&
              typeof review.review === "string" &&
              review.review.trim().length > 0,
          )
          .sort((first, second) => second.createdAt - first.createdAt);

        setFirestoreTestimonials(reviews);
        setReviewLoadError("");
      },
      (error) => {
        console.error("Failed to load approved reviews from Firestore.", error);
        setReviewLoadError("Approved reviews could not be loaded right now.");
      },
    );
  }, []);

  React.useEffect(() => {
    const dialog = contactDialogRef.current;
    if (!dialog) return;

    if (contactChannel && !dialog.open) dialog.showModal();
    if (!contactChannel && dialog.open) dialog.close();
  }, [contactChannel]);

  async function handleReviewSubmit(event) {
    event.preventDefault();
    const review = reviewText.trim();
    if (!reviewRating || !review) {
      setReviewStatus("Choose a rating and enter a review before submitting.");
      return;
    }
    if (!reviewWhatsAppConsent) {
      setReviewStatus("Please agree to share your review with the owner for moderation.");
      return;
    }

    setIsSubmittingReview(true);
    setReviewStatus("");
    try {
      const response = await fetch("/.netlify/functions/submit-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: reviewRating, review }),
      });
      const result = await response.json();
      if (!response.ok && result.saved !== true) {
        setReviewStatus(result.message || "Your review could not be submitted.");
        return;
      }
      if (result.saved !== true) {
        throw new Error("The review submission response was incomplete.");
      }

      setReviewRating(0);
      setReviewText("");
      setReviewWhatsAppConsent(false);
      setReviewStatus(
        result.notificationSent
          ? "Your review was sent to the owner for approval."
          : result.message,
      );
    } catch (error) {
      console.error("Failed to submit the review and confirm its status.", error);
      setReviewStatus(
        "We could not confirm whether your review was saved. Please contact BM Wellness before submitting it again.",
      );
    } finally {
      setIsSubmittingReview(false);
    }
  }

  function openContactChannel(channel, message, subject) {
    if (channel === "email") {
      window.location.href = `mailto:${businessEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      return;
    }

    if (channel !== "whatsapp") {
      throw new Error(`Unsupported contact channel: ${channel}`);
    }

    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
  }

  function handleContactSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const bookingSubject = String(formData.get("bookingSubject") || "").trim();
    const bookingDate = String(formData.get("bookingDate") || "").trim();
    const bookingNotes = String(formData.get("bookingNotes") || "").trim();
    const details = [
      name ? `Name: ${name}` : "",
      bookingSubject ? `Booking: ${bookingSubject}` : "",
      bookingDate ? `Preferred date: ${bookingDate}` : "",
      bookingNotes ? `Additional message: ${bookingNotes}` : "",
    ];
    const greeting = "Hello, I would like to enquire about booking with BM Wellness.";
    const message = [greeting, ...details].filter(Boolean).join("\n\n");
    const subject = bookingSubject
      ? `Booking request: ${bookingSubject}`
      : "Booking enquiry for BM Wellness";

    openContactChannel(contactChannel, message, subject);
  }

  function handleContactDirect() {
    const message = "Hello, I would like to enquire about booking with BM Wellness.";
    const subject = "Booking enquiry for BM Wellness";
    openContactChannel(contactChannel, message, subject);
  }

  const displayedTestimonials = [
    ...approvedTestimonials,
    ...firestoreTestimonials,
  ];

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

            <section
              ref={treeSectionRef}
              className={`tree-section${treeAnimationActive ? " tree-animation-active" : ""}`}
              id="community"
            >
              <div className="tree-intro">
                <p className="eyebrow">GROWING TOGETHER</p>
                <h2>Wellbeing takes root<br /><em>in community.</em></h2>
                <p>Moments of learning, care and connection help us grow.</p>
              </div>
              <div
                key={treeAnimationRun}
                className="tree-stage"
                aria-label="Community photos arranged in a growing tree"
              >
                <svg className="tree-branches" viewBox="0 0 600 600" aria-hidden="true">
                  <path
                    className="tree-trunk"
                    pathLength="1"
                    d="M300 590 C300 510 290 446 300 382 C309 314 298 253 300 170"
                  />
                  <path className="tree-branch" pathLength="1" d="M300 418 C251 380 199 357 126 327" />
                  <path className="tree-branch" pathLength="1" d="M300 378 C353 343 404 322 477 291" />
                  <path className="tree-branch" pathLength="1" d="M300 317 C254 279 221 238 191 183" />
                  <path className="tree-branch" pathLength="1" d="M301 275 C350 240 382 198 413 149" />
                  <path className="tree-branch" pathLength="1" d="M300 224 C273 187 260 146 257 112" />
                  <path className="tree-branch" pathLength="1" d="M302 219 C333 183 349 146 351 108" />
                </svg>
                <span className="tree-leaf tree-leaf-one" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-two" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-three" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-four" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-five" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-six" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-seven" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-eight" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-nine" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-ten" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-eleven" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-twelve" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-thirteen" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-fourteen" aria-hidden="true" />
                <span className="tree-leaf tree-leaf-fifteen" aria-hidden="true" />
                <div className="tree-photo-float tree-float-classroom tree-position-classroom">
                  <figure className="tree-photo tree-pop-classroom">
                    <img src="/community-tree-classroom.jpeg" alt="Facilitator speaking with students in a classroom" />
                  </figure>
                </div>
                <div className="tree-photo-float tree-float-learning tree-position-learning">
                  <figure className="tree-photo tree-pop-learning">
                    <img src="/community-tree-learning.jpeg" alt="A classroom learning session with students" />
                  </figure>
                </div>
                <div className="tree-photo-float tree-float-outreach tree-position-outreach">
                  <figure className="tree-photo tree-pop-outreach">
                    <img src="/community-tree-outreach.jpeg" alt="People gathered during a community outreach activity" />
                  </figure>
                </div>
                <div className="tree-photo-float tree-float-gathering tree-position-gathering">
                  <figure className="tree-photo tree-pop-gathering">
                    <img src="/community-tree-gathering.jpeg" alt="A large outdoor community gathering" />
                  </figure>
                </div>
                <div className="tree-photo-float tree-float-testimony tree-position-testimony">
                  <figure className="tree-photo tree-pop-testimony">
                    <img src="/wellness-testimony.jpeg" alt="A community wellbeing session" />
                  </figure>
                </div>
              </div>
            </section>

            <section className="testimonials-section" id="testimonials">
              <div className="testimonials-intro">
                <p className="eyebrow">TESTIMONIALS</p>
                <h2>Wellness, shared<br /><em>in the community.</em></h2>
              </div>
              <div className="testimonials-layout">
                <div className="testimonials-content">
                  <div className="approved-testimonials">
                    {displayedTestimonials.length > 0 ? (
                      displayedTestimonials.map((testimonial, index) => (
                        <article
                          className="approved-testimonial"
                          key={testimonial.id || `${testimonial.name}-${index}`}
                        >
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
                      <legend className="visually-hidden">Your rating</legend>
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
                      rows="2"
                      maxLength="1000"
                      required
                    />
                    <label className="review-whatsapp-consent">
                      <input
                        type="checkbox"
                        checked={reviewWhatsAppConsent}
                        onChange={(event) =>
                          setReviewWhatsAppConsent(event.target.checked)
                        }
                        required
                      />
                      <span>
                        I agree that my anonymous review will be sent privately to the
                        BM Wellness owner on WhatsApp for moderation and published
                        only if approved. I will avoid private health or identifying
                        details.
                      </span>
                    </label>
                    <button
                      className="review-submit"
                      type="submit"
                      disabled={isSubmittingReview}
                    >
                      {isSubmittingReview ? "Submitting..." : "Submit review"}
                    </button>
                    <p className="review-note">
                      Submitted reviews appear here after approval.
                    </p>
                    {reviewStatus && (
                      <p className="review-status" role="status" aria-live="polite">
                        {reviewStatus}
                      </p>
                    )}
                    {reviewLoadError && (
                      <p className="review-error" role="alert">
                        {reviewLoadError}
                      </p>
                    )}
                  </form>
                </div>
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
              Choose the level of support that fits your organisation. Get in touch
              to discuss pricing and tailor a package.
            </p>
          </div>

          <h3 className="package-section-title">Company packages</h3>
          <div className="package-grid">
            {packages.map((item) => (
              <article className="package-card" key={item.name}>
                <div className="package-topline">
                  <span>{item.number} / PACKAGE</span>
                </div>
                <h3>{item.name}</h3>
                <p className="package-description">{item.audience}</p>
                <ul className="package-features">
                  {item.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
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
                <ul className="service-features">
                  {service.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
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

        <section className="closing-section contact-section" id="contact">
          <h2>Contact us</h2>
          <p className="contact-prompt">
            Choose a channel to prepare your message, then open it with or without booking details.
          </p>
          <div className="contact-links">
            <button
              className="contact-send"
              type="button"
              onClick={() => setContactChannel("whatsapp")}
              aria-label="Choose WhatsApp"
            >
              <span className="contact-link whatsapp-contact-link"><WhatsAppIcon /></span>
              <span>WhatsApp</span>
            </button>
            <button
              className="contact-send"
              type="button"
              onClick={() => setContactChannel("email")}
              aria-label="Choose email"
            >
              <span className="contact-link email-contact-link"><EmailIcon /></span>
              <span>Email</span>
            </button>
          </div>

          <dialog
            ref={contactDialogRef}
            className="contact-dialog"
            aria-label={contactChannel ? `Optional ${contactChannel} contact form` : undefined}
            onCancel={() => setContactChannel("")}
          >
            {contactChannel && (
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="contact-form-heading">
                  <h3>Contact by {contactChannel === "email" ? "email" : "WhatsApp"}</h3>
                  <button
                    className="contact-dialog-close"
                    type="button"
                    onClick={() => setContactChannel("")}
                    aria-label="Close contact form"
                  >
                    &times;
                  </button>
                </div>
                <div className="contact-form-fields">
                  <label className="contact-field">
                    Your name (optional)
                    <input type="text" name="name" autoComplete="name" />
                  </label>
                  <label className="contact-field">
                    What would you like to book? (optional)
                    <input
                      type="text"
                      name="bookingSubject"
                      placeholder="e.g. An individual wellness session"
                    />
                  </label>
                  <label className="contact-field">
                    Preferred booking date (optional)
                    <input type="date" name="bookingDate" />
                  </label>
                  <label className="contact-field contact-field-full">
                    Additional message (optional)
                    <textarea name="bookingNotes" rows="3" />
                  </label>
                </div>

                <div className="contact-form-actions">
                  <button className="contact-form-submit" type="submit">
                    Open {contactChannel === "email" ? "Email" : "WhatsApp"} with details
                  </button>
                  <button className="contact-direct" type="button" onClick={handleContactDirect}>
                    Skip the form and open {contactChannel === "email" ? "Email" : "WhatsApp"}
                  </button>
                </div>
              </form>
            )}
          </dialog>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="/">
          <BrandLogo />
        </a>
        <span>Thoughtful wellness, for work and for life.</span>
        <span>© 2025 BM Wellness</span>
      </footer>
    </>
  );
}

function ReviewApprovalView({ token }) {
  const [review, setReview] = React.useState(null);
  const [error, setError] = React.useState("");
  const [decisionMessage, setDecisionMessage] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
    let isCurrent = true;

    async function loadPendingReview() {
      try {
        const response = await fetch("/.netlify/functions/review-approval", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "lookup", token }),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "This approval link is unavailable.");
        }
        if (isCurrent) setReview(result.review);
      } catch (loadError) {
        console.error("Failed to load the review approval page.", loadError);
        if (isCurrent) {
          setError(loadError.message || "The review could not be loaded.");
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadPendingReview();
    return () => {
      isCurrent = false;
    };
  }, [token]);

  async function handleDecision(decision) {
    setIsSubmitting(true);
    setError("");
    try {
      const response = await fetch("/.netlify/functions/review-approval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: decision, token }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "The review decision could not be saved.");
      }

      setReview(null);
      setDecisionMessage(result.message);
    } catch (decisionError) {
      console.error("Failed to save the WhatsApp review decision.", decisionError);
      setError(decisionError.message || "The review decision could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="review-approval-page">
      <section className="review-approval-card" aria-labelledby="review-approval-title">
        <a className="review-approval-brand" href="/">
          BM Wellness &amp; Support Services
        </a>
        <p className="eyebrow">PRIVATE REVIEW MODERATION</p>
        <h1 id="review-approval-title">Review approval</h1>
        {isLoading && <p role="status">Loading the pending review…</p>}
        {error && <p className="review-approval-message" role="alert">{error}</p>}
        {decisionMessage && (
          <p className="review-approval-message" role="status">{decisionMessage}</p>
        )}
        {review && (
          <>
            <article className="review-approval-content">
              <p className="approved-rating" aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}
              </p>
              <blockquote>{review.review}</blockquote>
              <p className="approved-reviewer">{review.name}</p>
            </article>
            <p>Approve to publish this review, or reject it to keep it private.</p>
            <div className="review-approval-actions">
              <button
                className="review-approval-button"
                type="button"
                disabled={isSubmitting}
                onClick={() => handleDecision("approve")}
              >
                {isSubmitting ? "Saving…" : "Approve review"}
              </button>
              <button
                className="review-approval-button review-approval-button-reject"
                type="button"
                disabled={isSubmitting}
                onClick={() => handleDecision("reject")}
              >
                Reject review
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function SiteRoot() {
  const token = new URLSearchParams(window.location.hash.slice(1)).get(
    "reviewApproval",
  );
  return token ? <ReviewApprovalView token={token} /> : <App />;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SiteRoot />
  </React.StrictMode>,
);
