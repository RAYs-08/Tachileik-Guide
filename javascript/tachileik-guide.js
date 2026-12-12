const url =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=20.45" +
  "&longitude=99.88" +
  "&current=temperature_2m,relative_humidity_2m,weather_code" +
  "&timezone=Asia%2FYangon";

// Fetch weather
function getWeatherDescription(code) {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code === 45 || code === 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rain Showers";
  if (code <= 86) return "Snow Showers";
  if (code <= 99) return "Thunderstorm";

  return "Unknown";
}

function updateWeather() {
  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error("Weather data unavailable");
      }
      return response.json();
    })
    .then(data => {
      const current = data.current;

      document.getElementById("temperature").textContent =
        `${current.temperature_2m}°C`;

      document.getElementById("weather").textContent =
        getWeatherDescription(current.weather_code);
    })
    .catch(error => {
      console.error("Weather error:", error);
    });
}

// Fetch immediately
updateWeather();

// Refresh every 10 minutes
setInterval(updateWeather, 600000);

// Display local time
const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Yangon",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true
});

function updateTime() {
  const element = document.getElementById("local-time");

  if (!element) return;

  const now = new Date();
  element.textContent = time.format(now).toUpperCase();
  element.dateTime = now.toISOString();
}

setInterval(updateTime, 60000);
updateTime();


// Display local date
function updateLocalDate() {
  const element = document.getElementById("local-date");

  if (!element) return;
  const now = new Date();
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Yangon",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(now);

  element.textContent = formattedDate;
  element.dateTime = now.toISOString();
}

setInterval(updateLocalDate, 60000);
updateLocalDate();


// Contact form
// Check if EmailJS loaded
if (typeof emailjs === "undefined") {
  console.error("EmailJS failed to load.");
} else {
  // Initialize EmailJS
  emailjs.init({
    publicKey: "FH3-3JE9q1YYgLBzo"
  });
}

//Contact form validation
const contactForm = document.getElementById("contact-form");

if (contactForm && typeof emailjs !== "undefined") {
  const formStatus = document.getElementById("form-status");

  const validationRules = {
    name: {
      errorId: "name-error",
      validate: value =>
        value.length >= 2 ? "" : "Please enter at least 2 characters."
    },
    email: {
      errorId: "email-error",
      validate: value => {
        if (!value) return "Please enter your email address.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          return "Please enter a valid email address.";
        }
        return "";
      }
    },
    title: {
      errorId: "title-error",
      validate: value =>
        value.length >= 2 ? "" : "Please enter a subject of at least 2 characters."
    },
    message: {
      errorId: "message-error",
      validate: value =>
        value.length >= 10 ? "" : "Please enter at least 10 characters."
    }
  };

  function validateField(field) {
    const rule = validationRules[field.name];
    if (!rule) return true;

    const value = field.value.trim();
    field.value = value;
    const errorMessage = rule.validate(value);
    const errorElement = document.getElementById(rule.errorId);

    field.setAttribute("aria-invalid", errorMessage ? "true" : "false");
    errorElement.textContent = errorMessage;

    return !errorMessage;
  }

  Object.keys(validationRules).forEach(fieldName => {
    const field = contactForm.elements[fieldName];

    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });

  contactForm.addEventListener("submit", async event => {
    event.preventDefault();

    let firstInvalidField = null;
    let isValid = true;

    Object.keys(validationRules).forEach(fieldName => {
      const field = contactForm.elements[fieldName];
      const fieldIsValid = validateField(field);

      if (!fieldIsValid) {
        isValid = false;
        firstInvalidField ||= field;
      }
    });

    if (!isValid) {
      formStatus.textContent = "Please correct the highlighted fields.";
      formStatus.className = "form-status-error";
      firstInvalidField.focus();
      return;
    }

    const submitBtn = contactForm.querySelector('[type="submit"]');

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    formStatus.textContent = "";

    const timeField = document.createElement("input");
    timeField.type = "hidden";
    timeField.name = "time";
    timeField.value = new Date().toLocaleString();

    contactForm.appendChild(timeField);

    try {
      await emailjs.sendForm(
        "service_iri94aq",
        "template_5hoicmy",
        contactForm
      );

      formStatus.textContent = "Your message has been sent successfully!";
      formStatus.className = "form-status-success";

      contactForm.reset();

      Object.keys(validationRules).forEach(fieldName => {
        const field = contactForm.elements[fieldName];
        const rule = validationRules[fieldName];

        field.setAttribute("aria-invalid", "false");
        document.getElementById(rule.errorId).textContent = "";
      });

    } catch (error) {
      console.error("EmailJS error:", error);

      formStatus.textContent = "Unable to send your message. Please try again.";
      formStatus.className = "form-status-error";

    } finally {
      timeField.remove();

      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
    }
  });
}