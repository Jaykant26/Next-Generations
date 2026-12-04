
const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");
const logoutButton = document.getElementById("logout-button");

// Load profile
async function loadProfile() {
    try {
        const user = await API.get("/auth/me");

        document.getElementById("profile-name").value = user.name || "";
        document.getElementById("profile-email").value = user.email || "";
        document.getElementById("profile-phone").value = user.phone || "";

    } catch (error) {
        window.location.href = "login.html";
    }
}

// Update profile
if (profileForm) {
    profileForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const profile = {
            name: document.getElementById("profile-name").value.trim(),
            phone: document.getElementById("profile-phone").value.trim()
        };

        try {
            const result = await API.put("/auth/profile", profile);

            profileMessage.textContent = result.message;

        } catch (error) {
            profileMessage.textContent = error.message;
        }
    });
}

// Logout
if (logoutButton) {
    logoutButton.addEventListener("click", async function() {
        try {
            await API.post("/auth/logout", {});
            window.location.href = "login.html";
        } catch (error) {
            profileMessage.textContent = error.message;
        }
    });
}

loadProfile();
