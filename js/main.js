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

  /* CONTACT FORM - PREPARE EMAIL */
  const form = document.getElementById("contactForm");

  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();

      const data = new FormData(form);

      const recipient = "info.curegenixpharma@gmail.com";

      const subject = encodeURIComponent(
        `[Curegenix Website] ${data.get("subject")}`
      );

      const body = encodeURIComponent(
        `Name: ${data.get("name")}\n` +
        `Email: ${data.get("email")}\n\n` +
        `Message:\n${data.get("message")}`
      );

      window.location.href =
        `mailto:${recipient}?subject=${subject}&body=${body}`;
    });
  }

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
