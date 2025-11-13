document.addEventListener("DOMContentLoaded", () => {
    // URL gốc của API
    const API_BASE_URL = "https://banhngot.fitlhu.com";

    // Lấy các phần tử DOM
    const container = document.getElementById("auth-container");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const showRegisterLink = document.getElementById("show-register");
    const showLoginLink = document.getElementById("show-login");
    const messageEl = document.getElementById("message");

    // --- 1. Xử lý chuyển đổi Form ---

    showRegisterLink.addEventListener("click", (e) => {
        e.preventDefault(); // Ngăn link tải lại trang
        loginForm.style.display = "none";
        registerForm.style.display = "flex";
        clearMessage();
    });

    showLoginLink.addEventListener("click", (e) => {
        e.preventDefault(); // Ngăn link tải lại trang
        registerForm.style.display = "none";
        loginForm.style.display = "flex";
        clearMessage();
    });

    // --- 2. Xử lý Form Đăng nhập ---

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault(); // Ngăn form gửi theo cách truyền thống
        clearMessage();

        const username = document.getElementById("login-username").value;
        const password = document.getElementById("login-password").value;

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (data.success) {
                // Đăng nhập thành công
                localStorage.setItem("authToken", data.data.token);
                showMessage(`Đăng nhập thành công! Đang chuyển hướng...`, "success");
                
                // CHUYỂN HƯỚNG SANG TRANG MỚI SAU 1.5 GIÂY
                setTimeout(() => {
                    window.location.href = "cakes.html"; // Chuyển đến trang bánh
                }, 1500);

            } else {
                // Đăng nhập thất bại
                showMessage(data.error || "Username hoặc password không đúng", "error");
            }
        } catch (error) {
            showMessage("Không thể kết nối đến máy chủ.", "error");
        }
    });

    // --- 3. Xử lý Form Đăng ký ---

    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearMessage();

        // Lấy giá trị từ form
        const username = document.getElementById("reg-username").value;
        const email = document.getElementById("reg-email").value;
        const password = document.getElementById("reg-password").value;
        const full_name = document.getElementById("reg-fullname").value;
        let avatar = document.getElementById("reg-avatar").value;
        if (!avatar) {
            avatar = `https://i.pravatar.cc/150?u=${username}`;
        }

        const requestBody = { username, email, password, full_name, avatar };

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json();

            if (data.success) {
                // Đăng ký thành công
                localStorage.setItem("authToken", data.data.token); // Tạm lưu token
                showMessage("Đăng ký thành công! Đang chuyển hướng...", "success");
                
                // CHUYỂN HƯỚNG SANG TRANG MỚI SAU 1.5 GIÂY
                 setTimeout(() => {
                    window.location.href = "cakes.html"; // Chuyển đến trang bánh
                }, 1500);

            } else {
                // Đăng ký thất bại
                showMessage(data.error || "Thông tin không hợp lệ.", "error");
            }
        } catch (error) {
            showMessage("Không thể kết nối đến máy chủ.", "error");
        }
    });

    // --- 4. Hàm tiện ích hiển thị thông báo ---

    function showMessage(msg, type = "error") {
        messageEl.textContent = msg;
        messageEl.className = `message ${type}`; // 'message error' hoặc 'message success'
    }

    function clearMessage() {
        messageEl.textContent = "";
        messageEl.className = "message";
    }
});