
document.addEventListener("DOMContentLoaded", () => {

  /* MOBILE NAVIGATION */
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");

      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );

      toggle.textContent = isOpen ? "×" : "☰";
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        toggle.textContent = "☰";
      });
    });
  }

  /* AUTOMATIC COPYRIGHT YEAR */
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* SCROLL REVEAL ANIMATIONS */
  const revealElements = document.querySelectorAll(
    ".section, .page-hero, .trust-strip, " +
    ".cta-section, .director-card, .product-tile, " +
    ".gallery-card, .company-detail, .contact-card, " +
    ".contact-form-wrap, .values-list > div, .notice"
  );

  revealElements.forEach(element => {
    element.classList.add("reveal");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach(element => {
      observer.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("is-visible");
    });
  }

  /*
    CONTACT FORM:
    No JavaScript submit handler here.
    Formspree handles submission directly
    through the form's action and method.
  */

  /* HEADER SHADOW ON SCROLL */
  const header = document.querySelector(".site-header");

  if (header) {
    const updateHeader = () => {
      header.style.boxShadow =
        window.scrollY > 20
          ? "0 8px 25px rgba(23, 27, 66, 0.08)"
          : "none";
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, {
      passive: true
    });
  }

});
