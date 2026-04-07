/**
 * Lumina Library Management System
 * Built with Vanilla JavaScript
 */

// --- STATE MANAGEMENT ---
const INITIAL_BOOKS = [
    { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', status: 'available' },
    { id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee', status: 'available' },
    { id: '3', title: '1984', author: 'George Orwell', status: 'available' }
];

const state = {
    users: JSON.parse(localStorage.getItem('lms_users')) || [],
    books: JSON.parse(localStorage.getItem('lms_books')) || INITIAL_BOOKS,
    borrowed: JSON.parse(localStorage.getItem('lms_borrowed')) || [], // {bookId, userId, dueDate, borrowDate}
    currentUser: JSON.parse(localStorage.getItem('lms_currentUser')) || null
};

function saveToLocalStorage() {
    localStorage.setItem('lms_users', JSON.stringify(state.users));
    localStorage.setItem('lms_books', JSON.stringify(state.books));
    localStorage.setItem('lms_borrowed', JSON.stringify(state.borrowed));
    localStorage.setItem('lms_currentUser', JSON.stringify(state.currentUser));
}

// --- NAVIGATION & ROUTING ---
const viewContainer = document.getElementById('view-container');
const mainHeader = document.getElementById('main-header');
const displayUsername = document.getElementById('display-username');
const logoutBtn = document.getElementById('logout-btn');

function showView(viewName, params = {}) {
    viewContainer.innerHTML = ''; // Clear current view
    
    // Header Visibility
    if (viewName === 'landing' || viewName === 'admin-login' || viewName === 'user-login' || viewName === 'user-signup') {
        mainHeader.style.display = 'none';
    } else {
        mainHeader.style.display = 'flex';
        displayUsername.textContent = state.currentUser ? (state.currentUser.role === 'admin' ? 'Admin' : state.currentUser.name) : '';
    }

    switch(viewName) {
        case 'landing': renderLanding(); break;
        case 'admin-login': renderAdminLogin(); break;
        case 'user-login': renderUserLogin(); break;
        case 'user-signup': renderUserSignup(); break;
        case 'admin-dashboard': renderAdminDashboard(); break;
        case 'user-dashboard': renderUserDashboard(); break;
        default: renderLanding();
    }
}

// --- UI RENDERING COMPONENTS ---

function renderLanding() {
    viewContainer.innerHTML = `
        <div class="landing-hero fade-in">
            <h1>Lumina Library</h1>
            <p style="color: var(--text-muted); font-size: 1.2rem;">Modern resources for a digital age.</p>
            <div class="role-selection">
                <div class="role-card" onclick="showView('admin-login')">
                    <i class="fas fa-user-shield"></i>
                    <h3>Admin</h3>
                    <p style="color: var(--text-muted); text-align: center;">Manage collection, track users, and generate reports.</p>
                </div>
                <div class="role-card" onclick="showView('user-login')">
                    <i class="fas fa-users"></i>
                    <h3>Student/Reader</h3>
                    <p style="color: var(--text-muted); text-align: center;">Browse books, borrow resources, and track deadlines.</p>
                </div>
            </div>
        </div>
    `;
}

function renderAdminLogin() {
    viewContainer.innerHTML = `
        <div class="form-container">
            <h2 style="margin-bottom: 30px; text-align: center;">Admin Access</h2>
            <form id="admin-login-form">
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="admin-user" required placeholder="admin">
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="admin-pass" required placeholder="admin123">
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Login</button>
            </form>
            <button class="btn-text" style="width: 100%; margin-top: 20px;" onclick="showView('landing')">← Back to Selection</button>
        </div>
    `;

    document.getElementById('admin-login-form').onsubmit = (e) => {
        e.preventDefault();
        const user = document.getElementById('admin-user').value;
        const pass = document.getElementById('admin-pass').value;

        if (user === 'admin' && pass === 'admin123') {
            state.currentUser = { role: 'admin', name: 'System Admin' };
            saveToLocalStorage();
            showToast('Welcome back, Admin!', 'success');
            showView('admin-dashboard');
        } else {
            showToast('Invalid credentials', 'error');
        }
    };
}

function renderUserLogin() {
    viewContainer.innerHTML = `
        <div class="form-container">
            <h2 style="margin-bottom: 30px; text-align: center;">Reader Sign In</h2>
            <form id="user-login-form">
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="login-username" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="login-pass" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Sign In</button>
            </form>
            <p style="margin-top: 20px; text-align: center; color: var(--text-muted);">
                Don't have an account? <span class="btn-text" style="color: var(--primary);" onclick="showView('user-signup')">Sign Up</span>
            </p>
            <button class="btn-text" style="width: 100%; margin-top: 20px;" onclick="showView('landing')">← Back to Selection</button>
        </div>
    `;

    document.getElementById('user-login-form').onsubmit = (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const pass = document.getElementById('login-pass').value;

        const foundUser = state.users.find(u => u.username === username && u.password === pass);
        if (foundUser) {
            state.currentUser = { ...foundUser, role: 'user' };
            saveToLocalStorage();
            showToast(`Welcome, ${foundUser.name}!`, 'success');
            showView('user-dashboard');
        } else {
            showToast('Invalid username or password', 'error');
        }
    };
}

function renderUserSignup() {
    viewContainer.innerHTML = `
        <div class="form-container">
            <h2 style="margin-bottom: 30px; text-align: center;">Create Reader Account</h2>
            <form id="signup-form">
                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" id="reg-name" required placeholder="John Doe">
                </div>
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="reg-user" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="reg-pass" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Create Account</button>
            </form>
            <p style="margin-top: 20px; text-align: center; color: var(--text-muted);">
                Already have an account? <span class="btn-text" style="color: var(--primary);" onclick="showView('user-login')">Sign In</span>
            </p>
        </div>
    `;

    document.getElementById('signup-form').onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const username = document.getElementById('reg-user').value;
        const password = document.getElementById('reg-pass').value;

        if (state.users.some(u => u.username === username)) {
            showToast('Username already exists', 'error');
            return;
        }

        const newUser = { id: Date.now().toString(), name, username, password };
        state.users.push(newUser);
        saveToLocalStorage();
        showToast('Account created! Please sign in.', 'success');
        showView('user-login');
    };
}

// --- ADMIN FEATURES ---

function renderAdminDashboard() {
    const totalBooks = state.books.length;
    const borrowedBooks = state.borrowed.length;
    const availableBooks = totalBooks - borrowedBooks;

    viewContainer.innerHTML = `
        <div class="dashboard-header" style="display: flex; justify-content: space-between; align-items: center;">
            <h2>Admin Dashboard Overview</h2>
            <button class="btn btn-primary" onclick="openAddBookModal()">+ Add New Book</button>
        </div>

        <div class="dashboard-grid">
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(99, 102, 241, 0.1); color: var(--primary);"><i class="fas fa-book"></i></div>
                <div class="stat-info">
                    <h4>Total Books</h4>
                    <p>${totalBooks}</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(245, 158, 11, 0.1); color: var(--warning);"><i class="fas fa-hand-holding"></i></div>
                <div class="stat-info">
                    <h4>Borrowed</h4>
                    <p>${borrowedBooks}</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);"><i class="fas fa-check-circle"></i></div>
                <div class="stat-info">
                    <h4>Available</h4>
                    <p>${availableBooks}</p>
                </div>
            </div>
        </div>

        <section style="margin-top: 50px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-end;">
                <h3>Book Collection</h3>
                <input type="text" id="admin-search" placeholder="Search by title or author..." style="width: 300px;">
            </div>
            <div class="table-container">
                <table id="books-table">
                    <thead>
                        <tr>
                            <th>Book Title</th>
                            <th>Author</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="books-list-body">
                        <!-- Filled by JS -->
                    </tbody>
                </table>
            </div>
        </section>

        <section style="margin-top: 50px;">
            <h3>Borrowing History</h3>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Book</th>
                            <th>User</th>
                            <th>Borrowed Date</th>
                            <th>Due Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${state.borrowed.map(item => {
                            const book = state.books.find(b => b.id === item.bookId);
                            const user = state.users.find(u => u.id === item.userId);
                            return `
                                <tr>
                                    <td>${book ? book.title : 'Deleted Book'}</td>
                                    <td>${user ? user.name : 'Unknown User'}</td>
                                    <td>${new Date(item.borrowDate).toLocaleDateString()}</td>
                                    <td style="color: ${isOverdue(item.dueDate) ? 'var(--error)' : 'inherit'}">
                                        ${new Date(item.dueDate).toLocaleDateString()}
                                        ${isOverdue(item.dueDate) ? ' (Overdue)' : ''}
                                    </td>
                                </tr>
                            `;
                        }).join('') || '<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No books are currently borrowed.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </section>
    `;

    renderAdminBooksList();
    document.getElementById('admin-search').oninput = (e) => renderAdminBooksList(e.target.value);
}

function renderAdminBooksList(searchTerm = '') {
    const listBody = document.getElementById('books-list-body');
    const filteredBooks = state.books.filter(b => 
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        b.author.toLowerCase().includes(searchTerm.toLowerCase())
    );

    listBody.innerHTML = filteredBooks.map(book => `
        <tr>
            <td><strong>${book.title}</strong></td>
            <td>${book.author}</td>
            <td><span class="book-badge badge-${book.status}">${book.status}</span></td>
            <td>
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-secondary btn-sm" onclick="openEditBookModal('${book.id}')" title="Edit"><i class="fas fa-edit"></i></button>
                    ${book.status === 'available' ? 
                        `<button class="btn btn-danger btn-sm" onclick="deleteBook('${book.id}')" title="Delete"><i class="fas fa-trash"></i></button>` : 
                        `<button class="btn btn-secondary btn-sm" disabled style="opacity: 0.5;"><i class="fas fa-trash"></i></button>`
                    }
                </div>
            </td>
        </tr>
    `).join('') || `<tr><td colspan="4" style="text-align: center; padding: 40px; color: var(--text-muted);">No books found matching your criteria.</td></tr>`;
}

function openAddBookModal() {
    renderModal('Add New Book', `
        <form id="modal-book-form">
            <div class="form-group">
                <label>Book Title</label>
                <input type="text" id="modal-title" required>
            </div>
            <div class="form-group">
                <label>Author</label>
                <input type="text" id="modal-author" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Add Book</button>
        </form>
    `);

    document.getElementById('modal-book-form').onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('modal-title').value;
        const author = document.getElementById('modal-author').value;
        
        state.books.push({ id: Date.now().toString(), title, author, status: 'available' });
        saveToLocalStorage();
        closeModal();
        showToast('Book added successfully!', 'success');
        renderAdminDashboard();
    };
}

function openEditBookModal(id) {
    const book = state.books.find(b => b.id === id);
    renderModal('Edit Book Details', `
        <form id="modal-edit-form">
            <div class="form-group">
                <label>Book Title</label>
                <input type="text" id="edit-title" value="${book.title}" required>
            </div>
            <div class="form-group">
                <label>Author</label>
                <input type="text" id="edit-author" value="${book.author}" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Save Changes</button>
        </form>
    `);

    document.getElementById('modal-edit-form').onsubmit = (e) => {
        e.preventDefault();
        book.title = document.getElementById('edit-title').value;
        book.author = document.getElementById('edit-author').value;
        saveToLocalStorage();
        closeModal();
        showToast('Book details updated', 'success');
        renderAdminDashboard();
    };
}

function deleteBook(id) {
    if (confirm('Are you sure you want to delete this book?')) {
        state.books = state.books.filter(b => b.id !== id);
        saveToLocalStorage();
        showToast('Book removed', 'success');
        renderAdminDashboard();
    }
}

// --- USER FEATURES ---

function renderUserDashboard() {
    viewContainer.innerHTML = `
        <div class="user-dashboard-top" style="display: flex; justify-content: space-between; align-items: flex-end;">
            <div>
                <h2>Welcome to Your Library</h2>
                <p id="deadline-notif" style="color: var(--secondary); font-weight: 500;"></p>
            </div>
            <input type="text" id="user-search" placeholder="Search books..." style="width: 300px;">
        </div>

        <section style="margin-top: 40px;">
            <h3>Currently Borrowed</h3>
            <div class="dashboard-grid" id="user-borrowed-grid">
                <!-- Filled by JS -->
            </div>
        </section>

        <section style="margin-top: 50px;">
            <h3>Available for You</h3>
            <div class="book-grid" id="user-available-grid" style="margin-top: 20px;">
                <!-- Filled by JS -->
            </div>
        </section>
    `;

    updateUserDashboardGrids();
    checkDeadlines();
    document.getElementById('user-search').oninput = (e) => updateUserDashboardGrids(e.target.value);
}

function updateUserDashboardGrids(searchTerm = '') {
    const borrowedGrid = document.getElementById('user-borrowed-grid');
    const availableGrid = document.getElementById('user-available-grid');

    const myBorrows = state.borrowed.filter(item => item.userId === state.currentUser.id);
    const availableBooks = state.books.filter(b => 
        b.status === 'available' && 
        (b.title.toLowerCase().includes(searchTerm.toLowerCase()) || b.author.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    borrowedGrid.innerHTML = myBorrows.map(item => {
        const book = state.books.find(b => b.id === item.bookId);
        if (!book) return '';
        const dueDate = new Date(item.dueDate);
        return `
            <div class="book-card" style="border-left: 4px solid var(--secondary);">
                <div>
                    <h4>${book.title}</h4>
                    <p style="color: var(--text-muted);">${book.author}</p>
                </div>
                <div>
                    <span style="font-size: 0.8rem; color: var(--text-muted);">Due Date:</span>
                    <p style="font-weight: 600; color: ${isOverdue(item.dueDate) ? 'var(--error)' : 'var(--accent)'}">
                        ${dueDate.toLocaleDateString()} ${isOverdue(item.dueDate) ? ' (Overdue!)' : ''}
                    </p>
                </div>
                <button class="btn btn-secondary" onclick="returnBook('${item.bookId}')">Return Book</button>
            </div>
        `;
    }).join('') || '<p style="color: var(--text-muted);">You have no borrowed books.</p>';

    availableGrid.innerHTML = availableBooks.map(book => `
        <div class="book-card">
            <span class="book-badge badge-available">Available</span>
            <div>
                <h4 style="margin-bottom: 5px;">${book.title}</h4>
                <p style="color: var(--text-muted);">${book.author}</p>
            </div>
            <button class="btn btn-primary" onclick="borrowBook('${book.id}')">Borrow Now</button>
        </div>
    `).join('') || '<p style="color: var(--text-muted);">No books found matching your search.</p>';
}

function borrowBook(id) {
    const userBorrows = state.borrowed.filter(item => item.userId === state.currentUser.id);
    if (userBorrows.length >= 3) {
        showToast('Limit reached! Max 3 books per reader.', 'error');
        return;
    }

    const book = state.books.find(b => b.id === id);
    if (book.status !== 'available') {
        showToast('This book is currently issued to someone else.', 'error');
        return;
    }

    // Modal to pick return date
    renderModal('Set Return Date', `
        <p style="margin-bottom: 20px; color: var(--text-muted);">Standard borrowing period is 7 days, but you can choose your deadline.</p>
        <div class="form-group">
            <label>Return By</label>
            <input type="date" id="borrow-deadline" min="${new Date().toISOString().split('T')[0]}" value="${getFutureDate(7)}">
        </div>
        <button id="confirm-borrow" class="btn btn-primary" style="width: 100%;">Confirm Borrowing</button>
    `);

    document.getElementById('confirm-borrow').onclick = () => {
        const deadline = document.getElementById('borrow-deadline').value;
        if (!deadline) return showToast('Please select a date', 'error');

        book.status = 'issued';
        state.borrowed.push({
            bookId: id,
            userId: state.currentUser.id,
            borrowDate: new Date().toISOString(),
            dueDate: new Date(deadline).toISOString()
        });

        saveToLocalStorage();
        closeModal();
        showToast(`'${book.title}' borrowed!`, 'success');
        renderUserDashboard();
    };
}

function returnBook(bookId) {
    const book = state.books.find(b => b.id === bookId);
    state.borrowed = state.borrowed.filter(item => !(item.bookId === bookId && item.userId === state.currentUser.id));
    if (book) book.status = 'available';

    saveToLocalStorage();
    showToast('Book returned. Thank you!', 'success');
    renderUserDashboard();
}

// --- UTILITIES ---

function showToast(msg, type = 'info') {
    const toast = document.getElementById('notification-toast');
    toast.textContent = msg;
    toast.className = `toast show ${type}`;
    
    // Add icon based on type
    const icon = type === 'success' ? 'fa-check-circle' : (type === 'error' ? 'fa-exclamation-triangle' : 'fa-info-circle');
    toast.innerHTML = `<i class="fas ${icon}"></i> ${msg}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function renderModal(title, contentHTML) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'active-modal';
    modal.innerHTML = `
        <div class="modal-content scale-in">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin: 0;">${title}</h3>
                <button class="btn-text" onclick="closeModal()"><i class="fas fa-times"></i></button>
            </div>
            ${contentHTML}
        </div>
    `;
    document.body.appendChild(modal);
}

function closeModal() {
    const modal = document.getElementById('active-modal');
    if (modal) modal.remove();
}

function isOverdue(dateString) {
    return new Date() > new Date(dateString);
}

function getFutureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
}

function checkDeadlines() {
    if (!state.currentUser || state.currentUser.role === 'admin') return;
    
    const contextNotif = document.getElementById('deadline-notif');
    const myBorrows = state.borrowed.filter(item => item.userId === state.currentUser.id);
    
    const nearDeadlines = myBorrows.filter(item => {
        const diff = new Date(item.dueDate) - new Date();
        const daysLeft = diff / (1000 * 60 * 60 * 24);
        return daysLeft >= 0 && daysLeft <= 2;
    });

    if (nearDeadlines.length > 0) {
        contextNotif.innerHTML = `<i class="fas fa-bell"></i> Heads up! You have ${nearDeadlines.length} book(s) due within 48 hours.`;
    } else {
        contextNotif.textContent = '';
    }
}

// Logout
logoutBtn.onclick = () => {
    state.currentUser = null;
    saveToLocalStorage();
    showView('landing');
};

// Initial Start
document.addEventListener('DOMContentLoaded', () => {
    if (state.currentUser) {
        showView(state.currentUser.role === 'admin' ? 'admin-dashboard' : 'user-dashboard');
    } else {
        showView('landing');
    }
});
