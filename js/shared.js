// ?�?�?? ?�?�?�?� ?�?�?�???� ?�?�?�?�?�?� ?�?�?�?�???�?�?� ???? ?�?�?�?�?�?�

// ========================================
// ?�?�?�?�?� ?�?�?�?�?� (Shared Cart Management)
// ========================================

if (typeof CartManager === 'undefined') {
  var CartManager = {
    getCart() {
      return JSON.parse(localStorage.getItem('cart')) || [];
    },

    saveCart(cart) {
      localStorage.setItem('cart', JSON.stringify(cart));
      this.updateCartCount();
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    },

    addToCart(product) {
      const cart = this.getCart();
      cart.push(product);
      this.saveCart(cart);
    },

    removeFromCart(index) {
      const cart = this.getCart();
      cart.splice(index, 1);
      this.saveCart(cart);
    },

    clearCart() {
      localStorage.removeItem('cart');
      this.updateCartCount();
    },

    getCartCount() {
      return this.getCart().length;
    },

    updateCartCount() {
      const count = this.getCartCount();
      const cartBadges = document.querySelectorAll('.cart-count');
      cartBadges.forEach((badge) => {
        if (count > 0) {
          badge.textContent = count;
          badge.style.display = 'inline';
        } else {
          badge.style.display = 'none';
        }
      });
    }
  };
}

// ========================================
// ?�?�?�?� ?�?�?�?�?�?� ?�?�?�?????�
// ========================================

// ========================================
// ?�?�?�?�?� ?�?�?�?�?�?�?� ?�?�?�?�???�?�?�?�??
// ========================================

const NavigationManager = {
  init() {
    // ???�???�?� toggle ?�?�?�?�?�?�?� ?�?�?�?�?�?�?�?�
    this.initMobileMenu();

    document.querySelectorAll('.icon').forEach((icon) => {
      icon.addEventListener('click', (e) => {
        e.preventDefault();
        const alt = icon.alt;

        if (alt === '?�?�?�') {
          const query = prompt('??�? ?�?�?�?� ?�?� ?�?�???�:');
          if (query) alert(`??�? ?�?�?�?�?� ?�?�: "${query}" (?�???� ?�?�???�?�???�)`);
        } else if (alt === '?�?�?� ?�?�?�?�???�???�??') {
          window.location.href = 'cart.html';
        } else if (alt === '?�?�?�?�?�???�???�') {
          alert('??�� ?�???�?� ?�?�?�?�?�???�???� (?�???� ?�?�???�?�???�)');
        }
      });
    });
  },

  initMobileMenu() {
    const nav = document.querySelector('nav');
    const header = document.querySelector('header');

    if (!nav || !header) return;

    // ?�?�?�???� ?�?� toggle ?�?�?�?�?�?�?�
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'mobile-menu-toggle';
    toggleBtn.innerHTML = '�?�';
    toggleBtn.setAttribute('aria-label', '?????� ?�?�?�?�?�?�?�');

    // ?�?�?�?�?� ?�?�?�?� ???? ?�?�?�?�?�???�
    const headerContainer = header.querySelector('.header-container');
    if (headerContainer) {
      headerContainer.insertBefore(toggleBtn, headerContainer.firstChild);
    }

    // ?�?�?�???� ?�?�?????� ?�?�???�?�???�
    toggleBtn.addEventListener('click', () => {
      nav.classList.toggle('mobile-menu-active');
      toggleBtn.innerHTML = nav.classList.contains('mobile-menu-active') ? '✕' : '�?�';
      toggleBtn.setAttribute(
        'aria-label',
        nav.classList.contains('mobile-menu-active')
          ? '?�???�?�?� ?�?�?�?�?�?�?�'
          : '?????� ?�?�?�?�?�?�?�'
      );
    });

    // ?�???�?�?� ?�?�?�?�?�?�?� ?�?�?� ?�?�?�???� ?�?�?� ?�?�?�?�
    const navLinks = nav.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('mobile-menu-active');
        toggleBtn.innerHTML = '�?�';
        toggleBtn.setAttribute('aria-label', '?????� ?�?�?�?�?�?�?�');
      });
    });

    // ?�???�?�?� ?�?�?�?�?�?�?� ?�?�?� ?�?�?�???� ?�?�?�?�?�?�
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target)) {
        nav.classList.remove('mobile-menu-active');
        toggleBtn.innerHTML = '�?�';
      }
    });
  }
};

// ========================================
// ?�?�?�?�?� ?�?�?�?�???�?�??
// ========================================

const ProductManager = {
  API_URL: 'data/products.json',

  fetch() {
    try {
      const modified = localStorage.getItem('products_modified');
      if (modified) {
        // if an overridden products array exists in localStorage, use it
        const parsed = JSON.parse(modified);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return Promise.resolve(parsed);
        }
      }
    } catch (e) {
      console.warn('Could not read products_modified from localStorage', e);
    }

    return fetch(this.API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
        return res.json();
      })
      .catch((err) => {
        console.error('?�?�?�:', err);
        throw err;
      });
  },

  deleteLocal(id) {
    // للبيانات المحلية فقط - حفظ الحالة في localStorage
    const deleted = JSON.parse(localStorage.getItem('deleted_products') || '[]');
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem('deleted_products', JSON.stringify(deleted));
    }
    return Promise.resolve({ success: true });
  }
};

// Helper: robust fetch wrapper with logging and non-OK handling
function fetchJson(url, options = {}) {
  console.log('�??�? fetchJson request:', url, options);
  return fetch(url, options)
    .then((res) => {
      console.log('⬅�? fetchJson response:', url, res.status, res);
      if (!res.ok) {
        return res.text().then((text) => {
          console.error('fetchJson non-OK:', url, res.status, text);
          const err = new Error(`Request failed ${res.status}`);
          err.status = res.status;
          err.body = text;
          throw err;
        });
      }
      return res.json();
    })
    .catch((err) => {
      console.error('fetchJson error for', url, err);
      throw err;
    });
}

// ========================================
// ???�???�?� ?�?�?�?�?� ?�?�?� ???�?�???� ?�?�?�???�?�
// ========================================

document.addEventListener('DOMContentLoaded', function () {
  // ???�???�?� ?�?�?�?�?�?�?�
  NavigationManager.init();

  // ???�?�???� ?�?�?�?� ?�?�?�?�?�
  CartManager.updateCartCount();

  // ?�?�?�???� ?�?�?� ?�???�?�???� ?�?�?�?�?�?� ?�?�?� ?????????� ?�?�?�?�?�
  window.addEventListener('cartUpdated', () => {
    CartManager.updateCartCount();
  });

  // ?�?�???�?� ?�?�?� ???�?�???�?�?? ?�?�?�?�???�?�??
  window.addEventListener('productsUpdated', () => {
    CartManager.updateCartCount();
  });
});

// ========================================
// ?�?�?� ?�?�?�???�?�?? ?�?�?�?�???�???�
// ========================================

function showMessage(message, type = 'success') {
  const msgElement = document.getElementById('success-msg');
  if (!msgElement) {
    console.log(message);
    return;
  }
  msgElement.textContent = message;
  msgElement.style.background = type === 'success' ? '#4caf50' : '#f44336';
  msgElement.classList.add('show');
  setTimeout(() => msgElement.classList.remove('show'), 3000);
}
