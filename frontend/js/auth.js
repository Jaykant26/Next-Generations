

// Signup
const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("signup-name").value.trim();
        const email = document.getElementById("signup-email").value.trim().toLowerCase();
        const phone = document.getElementById("signup-phone").value.trim();
        const password = document.getElementById("signup-password").value;
        const confirmPassword = document.getElementById("confirm-password").value;
        const message = document.getElementById("signup-message");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must be at least 8 characters.";
            return;
        }

        try {
            await API.post("/auth/register", {
                name,
                email,
                phone,
                password
            });

            message.textContent =
                "Account created successfully! Redirecting...";

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            message.textContent =
                error.message || "Registration failed.";
        }
    });
}


// Login
const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;
        const message = document.getElementById("login-message");

        try {
            const result = await API.post("/auth/login", {
                email,
                password
            });

            message.textContent = "Login successful! Redirecting...";

            localStorage.setItem("nextgen-current-user", JSON.stringify(result.user));

            setTimeout(() => {
                if (result.user.role === "admin") {
                    window.location.href = "admin-dashboard.html";
                } else {
                    window.location.href = "../index.html";
                }
            }, 1000);

        } catch (error) {
            message.textContent = error.message || "Login failed.";
        }
    });
}



// Forgot Password
const forgotForm = document.getElementById("forgot-form");

if (forgotForm) {
    forgotForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("forgot-email").value.trim().toLowerCase();
        const message = document.getElementById("forgot-message");

        try {
            const result = await API.post("/auth/forgot-password", {
                email
            });

            message.textContent = "Reset request created successfully. Opening reset page...";

            setTimeout(() => {
                window.location.href =
                    "reset-password.html?token=" +
                    encodeURIComponent(result.resetToken);
            }, 1000);

        } catch (error) {
            message.textContent =
                error.message || "Unable to process password reset request.";
        }
    });
}


// Reset Password
const resetForm = document.getElementById("reset-form");

if (resetForm) {
    resetForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const password =
            document.getElementById("new-password").value;

        const confirmPassword =
            document.getElementById("confirm-new-password").value;

        const message =
            document.getElementById("reset-message");

        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        if (!token) {
            message.textContent = "Invalid or missing reset token.";
            return;
        }

        try {
            const result = await API.post("/auth/reset-password", {
                token,
                password
            });

            message.textContent = result.message;

            resetForm.reset();

        } catch (error) {
            message.textContent =
                error.message || "Unable to reset password.";
        }
    });
}
