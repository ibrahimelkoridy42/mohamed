// Minimal auth helper to avoid 404s and provide basic client-side auth utilities

function getCurrentUser() {
  try {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('getCurrentUser parse error', e);
    return null;
  }
}

function setCurrentUser(user) {
  try {
    localStorage.setItem('currentUser', JSON.stringify(user));
    window.dispatchEvent(new Event('authChanged'));
  } catch (e) {
    console.error('setCurrentUser error', e);
  }
}

function logoutUser() {
  try {
    localStorage.removeItem('currentUser');
    window.dispatchEvent(new Event('authChanged'));
    // Update UI: hide logout button if exists, show login button
    const logoutBtn = document.querySelector('[data-logout-btn]');
    const loginBtn = document.querySelector('[data-login-btn]');
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (loginBtn) loginBtn.style.display = 'inline-block';
    console.log('âœ… User logged out');
  } catch (e) {
    console.error('logoutUser error', e);
  }
}

// Initialize auth UI state
document.addEventListener('DOMContentLoaded', function () {
  try {
    const user = getCurrentUser();
    const logoutBtn = document.querySelector('[data-logout-btn]');
    const loginBtn = document.querySelector('[data-login-btn]');
    function updateAuthUI(u) {
      const usr = u || getCurrentUser();
      const navAdmin = document.querySelector('.nav-admin');
      if (usr && usr.isAdmin) {
        if (logoutBtn) {
          logoutBtn.style.display = 'inline-block';
          logoutBtn.textContent = `🚪 خروج (${usr.name})`;
        }
        if (loginBtn) loginBtn.style.display = 'none';
        if (navAdmin) navAdmin.style.display = 'inline-block';
      } else if (usr && usr.name) {
        if (logoutBtn) {
          logoutBtn.style.display = 'inline-block';
          logoutBtn.textContent = `🚪 خروج (${usr.name})`;
        }
        if (loginBtn) loginBtn.style.display = 'none';
        if (navAdmin) navAdmin.style.display = 'none';
      } else {
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (navAdmin) navAdmin.style.display = 'none';
      }
    }

    updateAuthUI(user);

    // react to auth changes from other parts of the app
    window.addEventListener('authChanged', function () {
      updateAuthUI();
    });
  } catch (e) {
    console.error('auth init error', e);
  }
});
