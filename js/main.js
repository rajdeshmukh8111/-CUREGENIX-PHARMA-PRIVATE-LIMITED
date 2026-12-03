
document.addEventListener("DOMContentLoaded", () => {

  // MOBILE NAVIGATION

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  if (toggle && nav) {

    toggle.addEventListener("click", () => {

      const open = nav.classList.toggle("open");

      toggle.setAttribute(
        "aria-expanded",
        String(open)
      );

      toggle.textContent = open ? "×" : "☰";

    });

  }

  // AUTOMATIC COPYRIGHT YEAR

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // CONTACT FORM

  const form = document.getElementById("contactForm");

  if (form) {

    form.addEventListener("submit", (event) => {

      event.preventDefault();

      const data = new FormData(form);

      const subject = encodeURIComponent(
        `[Curegenix Website] ${data.get("subject")}`
      );

      const body = encodeURIComponent(
        `Name: ${data.get("name")}
Email: ${data.get("email")}

${data.get("message")}`
      );

      // Replace with your official company email.

      window.location.href =
        `mailto:your-email@curegenix.in?subject=${subject}&body=${body}`;

    });

  }

});

