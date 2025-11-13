document.addEventListener("DOMContentLoaded", () => {
    // URL gốc của API
    const API_BASE_URL = "https://banhngot.fitlhu.com";
    
    // Lấy token từ localStorage
    const token = localStorage.getItem("authToken");

    // Lấy các phần tử DOM
    const welcomeMessageEl = document.getElementById("welcome-message");
    const userAvatarEl = document.getElementById("user-avatar");
    const logoutButton = document.getElementById("logout-button");
    const cakeListContainer = document.getElementById("cake-list");
    const createCakeForm = document.getElementById("create-cake-form");
    const cakeMessageEl = document.getElementById("cake-message");

    // --- 1. Kiểm tra đăng nhập ---
    function checkLogin() {
        if (!token) {
            window.location.href = "index.html";
        }
    }

    // --- 2. Lấy thông tin Profile ---
    async function fetchProfile() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}` // Gửi token trong header
                }
            });

            if (response.status === 401) {
                logout(); 
                return;
            }

            const result = await response.json();
            if (result.success) {
                welcomeMessageEl.textContent = `Chào mừng, ${result.data.full_name}!`;
                if (result.data.avatar) {
                    userAvatarEl.src = result.data.avatar;
                }
            } else {
                welcomeMessageEl.textContent = "Chào mừng, Khách!";
            }
        } catch (error) {
            console.error("Lỗi fetch profile:", error);
            welcomeMessageEl.textContent = "Không thể tải thông tin";
        }
    }

    // --- 3. Lấy và hiển thị danh sách bánh ---
    async function fetchCakes() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/cakes?limit=20&sort=created_at_desc`);
            const result = await response.json();

            if (result.success) {
                renderCakes(result.data);
            } else {
                cakeListContainer.innerHTML = "<p>Không thể tải danh sách bánh.</p>";
            }
        } catch (error) {
            console.error("Lỗi fetch cakes:", error);
            cakeListContainer.innerHTML = "<p>Lỗi kết nối máy chủ.</p>";
        }
    }

    // Hàm để "vẽ" bánh ra HTML
    function renderCakes(cakes) {
        if (cakes.length === 0) {
            cakeListContainer.innerHTML = "<p>Chưa có chiếc bánh nào 😢</p>";
            return;
        }

        cakeListContainer.innerHTML = ""; // Xóa nội dung "Đang tải..."
        cakes.forEach(cake => {
            const cakeCard = document.createElement("div");
            cakeCard.className = "cake-card";
            cakeCard.innerHTML = `
                <img src="${cake.image}" alt="${cake.name}" onerror="this.src='https://via.placeholder.com/300x180.png?text=H%C3%ACnh+%E1%BA%A3nh+l%E1%BB%97i'">
                <div class="cake-card-content">
                    <h3>${cake.name}</h3>
                    <span class="category">${cake.category}</span>
                    <div class="price">${cake.price.toLocaleString('vi-VN')} VNĐ</div>
                    <p>${cake.description || "Không có mô tả"}</p>
                    <div class="creator">Tạo bởi: ${cake.creator_name || 'Không rõ'}</div>
                </div>
            `;
            cakeListContainer.appendChild(cakeCard);
        });
    }

    // --- 4. Xử lý Form Thêm Bánh Mới (ĐÃ SỬA LỖI) ---
    createCakeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        showMessage("", "clear"); 

        const name = document.getElementById("cake-name").value;
        const category = document.getElementById("cake-category").value;
        const priceInput = document.getElementById("cake-price").value; // Lấy giá trị chuỗi
        const image = document.getElementById("cake-image").value;
        const description = document.getElementById("cake-description").value;

        // === SỬA LỖI LOGIC TẠI ĐÂY ===
        // 1. Kiểm tra các trường bắt buộc (trừ price)
        if (!name || !category || !image) {
            showMessage("Vui lòng điền Tên, Loại bánh, và Hình ảnh.", "error");
            return;
        }
        
        // 2. Kiểm tra price riêng, cho phép giá trị 0
        let price;
        if (priceInput === "") { // Nếu để trống
             showMessage("Vui lòng nhập Giá tiền.", "error");
             return;
        } else {
            price = parseInt(priceInput); // Chuyển sang số
            if (isNaN(price)) { // Nếu nhập chữ
                 showMessage("Giá tiền phải là một con số.", "error");
                 return;
            }
        }
        // === KẾT THÚC SỬA LỖI ===

        const cakeData = { name, category, price, image, description };

        try {
            const response = await fetch(`${API_BASE_URL}/api/cakes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` // Yêu cầu đăng nhập
                },
                body: JSON.stringify(cakeData)
            });

            const result = await response.json();
            
            if (response.status === 201) { // 201 Created (Tạo thành công)
                showMessage("Thêm bánh mới thành công!", "success");
                createCakeForm.reset(); 
                fetchCakes(); 
            } else {
                // Hiển thị lỗi từ server
                showMessage(result.error || `Lỗi ${response.status}: Có gì đó không đúng.`, "error");
            }

        } catch (error) {
            console.error("Lỗi tạo bánh:", error);
            showMessage("Lỗi kết nối máy chủ khi tạo bánh.", "error");
        }
    });

    // --- 5. Xử lý Đăng xuất ---
    function logout() {
        localStorage.removeItem("authToken"); // Xóa token
        window.location.href = "index.html"; // Quay về trang đăng nhập
    }

    logoutButton.addEventListener("click", logout);

    // --- Hàm tiện ích hiển thị thông báo ---
    function showMessage(msg, type) {
        if (type === "clear") {
            cakeMessageEl.textContent = "";
            cakeMessageEl.className = "message";
        } else {
            cakeMessageEl.textContent = msg;
            cakeMessageEl.className = `message ${type}`;
        }
    }

    // --- Chạy các hàm khởi tạo ---
    checkLogin();
    fetchProfile();
    fetchCakes();
});