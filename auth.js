const AUTH_URL = "http://localhost:5000/api/auth";

function showMessage(message, color) {
  const el = document.getElementById("message");
  if (el) {
    el.textContent = message;
    el.style.color = color;
  }
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(`${AUTH_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Registration failed.");
      showMessage("Account created successfully! Please login.", "green");
      registerForm.reset();
      setTimeout(() => window.location.href = "login.html", 1200);
    } catch (error) {
      showMessage(error.message || "Cannot connect to backend. Start the server first.", "red");
    }
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed.");
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      showMessage("Login successful!", "green");
      setTimeout(() => window.location.href = "index.html", 700);
    } catch (error) {
      showMessage(error.message || "Cannot connect to backend. Start the server first.", "red");
    }
  });
}
