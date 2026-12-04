
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const message = {
            name: document.getElementById("contact-name").value.trim(),
            email: document.getElementById("contact-email").value.trim(),
            subject: document.getElementById("contact-subject").value.trim(),
            message: document.getElementById("contact-message").value.trim()
        };

        const status = document.getElementById("contact-status");

        try {
            await API.post("/contact", message);

            status.textContent =
                "Your message has been submitted successfully.";

            contactForm.reset();

        } catch (error) {
            status.textContent =
                error.message || "Failed to submit your message.";
        }
    });
}
