document.addEventListener("DOMContentLoaded", function () {
    
    // ===== SECTION 0: DYNAMIC DASHBOARD COUNTERS =====
    if (window.location.pathname.includes('admin-dashboard.html')) {
        const allUsers = JSON.parse(localStorage.getItem("allUsers")) || [];
        const allApps = JSON.parse(localStorage.getItem("applications")) || [];
        const allTasks = JSON.parse(localStorage.getItem("assignedTasks")) || [];

        const internCount = allUsers.filter(u => u.role === "Student").length;
        const acceptedCount = allApps.filter(a => a.status === "Accepted").length;

        if (document.getElementById('statInterns')) document.getElementById('statInterns').innerText = internCount;
        if (document.getElementById('statApps')) document.getElementById('statApps').innerText = allApps.length;
        if (document.getElementById('statTasks')) document.getElementById('statTasks').innerText = allTasks.length;
        if (document.getElementById('statCompleted')) document.getElementById('statCompleted').innerText = acceptedCount;
    }

    // ===== SECTION 1: THEME ENGINE & GREETING =====
    const savedTheme = localStorage.getItem("theme");
    const themeBtn = document.getElementById("themeBtn");
    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        if (themeBtn) themeBtn.innerText = "🌞";
    }

    const welcomeText = document.getElementById("welcomeText");
    if (welcomeText) {
        welcomeText.innerText = "Welcome, " + (sessionStorage.getItem("username") || "User");
    }

    // ===== SECTION 2: MULTI-USER REGISTRATION =====
    const regForm = document.getElementById("regForm");
    if (regForm) {
        regForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const users = JSON.parse(localStorage.getItem("allUsers")) || [];
            const email = document.getElementById("regEmail").value;

            if (users.find(u => u.email === email)) {
                alert("This email is already registered!");
                return;
            }

            users.push({
                name: document.getElementById("regName").value,
                email: email,
                password: document.getElementById("regPassword").value,
                role: document.getElementById("regRole").value
            });

            localStorage.setItem("allUsers", JSON.stringify(users));
            alert("Registration Successful! Redirecting to login...");
            window.location.href = "login.html";
        });
    }

    // ===== SECTION 3: LOGIN SYSTEM =====
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const users = JSON.parse(localStorage.getItem("allUsers")) || [];
            const email = document.getElementById("loginEmail").value;
            const pass = document.getElementById("loginPassword").value;

            const user = users.find(u => u.email === email && u.password === pass);

            if (user) {
                sessionStorage.setItem("username", user.name);
                sessionStorage.setItem("role", user.role);
                window.location.href = (user.role === "Admin") ? "admin-dashboard.html" : "student-dashboard.html";
            } else {
                const loginMsg = document.getElementById("loginMsg");
                if (loginMsg) loginMsg.innerText = "Error: Invalid Email or Password!";
            }
        });
    }

    // ===== SECTION 4: ADMIN - POSTING INTERNSHIPS =====
    const postForm = document.getElementById("postInternshipForm");
    if (postForm) {
        postForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const internships = JSON.parse(localStorage.getItem('internships')) || [];
            internships.push({
                id: Date.now(),
                title: document.getElementById('intTitle').value,
                desc: document.getElementById('intDesc').value,
                date: new Date().toLocaleDateString()
            });
            localStorage.setItem('internships', JSON.stringify(internships));
            alert("Success: Internship Opportunity Posted!");
            window.location.href = "manage-internships.html";
        });
    }

    // ===== SECTION 5: STUDENT - APPLY & VIEW STATUS =====
    const list = document.getElementById('internshipList');
    if (list && window.location.pathname.includes('apply.html')) {
        const data = JSON.parse(localStorage.getItem('internships')) || [];
        const apps = JSON.parse(localStorage.getItem('applications')) || [];
        const myName = sessionStorage.getItem("username");

        list.innerHTML = data.length ? data.map(i => {
            const myApp = apps.find(a => a.internshipId == i.id && a.studentName === myName);
            const statusButton = myApp 
                ? `<p style="color: #3b82f6; font-weight: bold;">Status: ${myApp.status}</p>` 
                : `<button onclick="applyForInternship('${i.id}')" class="hero-btn primary" style="cursor:pointer; padding: 10px 20px;">Apply Now</button>`;

            return `
                <div class="internship-card" style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 15px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                    <h4>${i.title}</h4>
                    <p>${i.desc}</p>
                    <small>Posted on: ${i.date}</small>
                    <div style="margin-top: 10px;">${statusButton}</div>
                </div>`;
        }).join('') : "<p>No internships found at the moment.</p>";
    }

    // ===== SECTION 6: ADMIN - MANAGE APPLICATIONS =====
    const adminAppList = document.getElementById('adminAppList');
    if (adminAppList && window.location.pathname.includes('view-applications.html')) {
        const apps = JSON.parse(localStorage.getItem('applications')) || [];
        adminAppList.innerHTML = apps.length ? apps.map(app => `
            <div class="card" style="margin-bottom: 15px;">
                <h3>Student: ${app.studentName}</h3>
                <p>Status: <strong style="color: orange;">${app.status}</strong></p>
                <div style="margin-top: 10px;">
                    <button onclick="updateAppStatus(${app.appId}, 'Accepted')" style="background:#10b981; color:white; border:none; padding:8px 12px; border-radius:5px; cursor:pointer;">Accept</button>
                    <button onclick="updateAppStatus(${app.appId}, 'Rejected')" style="background:#ef4444; color:white; border:none; padding:8px 12px; border-radius:5px; cursor:pointer; margin-left:5px;">Reject</button>
                    <button onclick="giveFeedback('${app.studentName}')" style="background:#3b82f6; color:white; border:none; padding:8px 12px; border-radius:5px; cursor:pointer; margin-left:5px;">Send Feedback</button>
                </div>
            </div>`).join('') : "<p>No applications to review.</p>";
    }

    // ===== SECTION 7: STUDENT - VIEW ASSIGNED TASKS =====
    const taskList = document.getElementById('taskList');
    if (taskList && window.location.pathname.includes('tasks.html')) {
        const tasks = JSON.parse(localStorage.getItem('assignedTasks')) || [];
        taskList.innerHTML = tasks.length ? tasks.map(t => `
            <div class="card">
                <h3>${t.title}</h3>
                <p>${t.description}</p>
                <small>Deadline: <strong>${t.deadline}</strong></small>
            </div>`).join('') : "<p>You have no pending tasks.</p>";
    }

    // ===== SECTION 8: STUDENT - FEEDBACK PAGE =====
    const feedbackList = document.getElementById('studentFeedbackList');
    if (feedbackList && window.location.pathname.includes('feedback.html')) {
        const allFeedback = JSON.parse(localStorage.getItem('allFeedback')) || [];
        const myName = sessionStorage.getItem("username");
        const myFeedback = allFeedback.filter(f => f.student === myName);
        
        feedbackList.innerHTML = myFeedback.length ? myFeedback.map(f => `
            <div class="card">
                <p>"${f.message}"</p>
                <small>Sent on: ${f.date}</small>
            </div>`).join('') : "<p>No feedback received yet.</p>";
    }

    // ===== SECTION 9: ADMIN - MANAGE INTERNSHIPS (Now inside DOMContentLoaded) =====
    const adminIntList = document.getElementById('adminInternshipList');
    if (adminIntList && window.location.pathname.includes('manage-internships.html')) {
        const internships = JSON.parse(localStorage.getItem('internships')) || [];
        adminIntList.innerHTML = internships.length ? internships.map(i => `
            <div class="card" style="margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h3 style="color: #0f766e;">${i.title}</h3>
                    <p>${i.desc}</p>
                    <small style="color: #64748b;">Posted on: ${i.date}</small>
                </div>
                <button onclick="deleteInternship(${i.id})" style="background:#ef4444; color:white; border:none; padding:10px 15px; border-radius:8px; cursor:pointer; font-weight: bold;">Delete Post</button>
            </div>`).join('') : "<div class='card'><p>No internships posted yet.</p></div>";
    }
});

// ================= GLOBAL HELPER FUNCTIONS =================

window.deleteInternship = function(id) {
    if(confirm("Are you sure you want to delete this internship post?")) {
        let internships = JSON.parse(localStorage.getItem('internships')) || [];
        internships = internships.filter(i => i.id != id);
        localStorage.setItem('internships', JSON.stringify(internships));
        location.reload();
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    const themeBtn = document.getElementById("themeBtn");
    if (themeBtn) themeBtn.innerText = isDark ? "🌞" : "🌙";
}

function applyForInternship(id) {
    const name = sessionStorage.getItem("username");
    if (!name) return alert("Please login first!");
    const apps = JSON.parse(localStorage.getItem('applications')) || [];
    apps.push({ appId: Date.now(), internshipId: id, studentName: name, status: "Pending" });
    localStorage.setItem('applications', JSON.stringify(apps));
    alert("Application sent successfully!");
    location.reload();
}

function updateAppStatus(appId, newStatus) {
    let apps = JSON.parse(localStorage.getItem('applications')) || [];
    apps = apps.map(a => a.appId == appId ? { ...a, status: newStatus } : a);
    localStorage.setItem('applications', JSON.stringify(apps));
    alert("Status updated to: " + newStatus);
    location.reload();
}

function giveFeedback(studentName) {
    const msg = prompt("Enter feedback for " + studentName + ":");
    if (msg) {
        const feed = JSON.parse(localStorage.getItem('allFeedback')) || [];
        feed.push({ student: studentName, message: msg, date: new Date().toLocaleDateString() });
        localStorage.setItem('allFeedback', JSON.stringify(feed));
        alert("Feedback delivered!");
    }
}

function logout() {
    sessionStorage.clear();
    window.location.href = "index.html";
}