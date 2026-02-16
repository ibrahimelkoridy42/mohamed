// main.js - page initializers (cleaned)
// Store selected category globally
let selectedCategory = null;

// Helper: safe DOM query with debug
function qs(id) {
  return document.getElementById(id);
}

// Load featured products into a container with id 'featured-section' (if present)
function loadFeaturedProducts() {
  const featuredSection = qs('featured-section') || qs('featuredSection');
  if (!featuredSection) {
    console.debug('ℹ�? featured section not present; skipping loadFeaturedProducts');
    return;
  }

  fetchJson('data/products.json')
    .then((products) => {
      console.log(
        '??�� all products received for featured:',
        Array.isArray(products) ? products.length : 'unknown'
      );

      const list = document.createElement('div');
      list.style.cssText = `
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                gap: 30px;
                padding: 10px;
            `;

      if (!products || products.length === 0) {
        list.innerHTML =
          '<p style="text-align: center; grid-column: 1/-1; padding: 40px; color: #999; font-size: 1.1em;">?�?� ???�?�?� ?�?�???�?�?? ?�???�?�?�</p>';
        featuredSection.innerHTML = '';
        featuredSection.appendChild(list);
        return;
      }

      const featured = products.slice(0, 6);
      const deletedImages = JSON.parse(localStorage.getItem('deleted_images') || '[]');

      featured.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.cssText = `
                    background: white;
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.08);
                    transition: all 0.4s cubic-bezier(0.23, 1, 0.320, 1);
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    animation: slideUpFeatured 0.6s ease-out forwards;
                    animation-delay: ${index * 0.1}s;
                    opacity: 0;
                `;

        const btn = `<button onclick="addProductToCart('${product.id}', '${(product.name || '').replace(/'/g, "\\'")}', ${product.price}, '${(product.image || '').replace(/'/g, "\\'")}')" style="width: 100%; padding: 14px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 0; cursor: pointer; font-weight: 700; font-size: 0.95em; transition: all 0.3s; letter-spacing: 0.5px;">??�� ?�?�?? ?�?�?�?�?�</button>`;

        const hasImage = product.image && !deletedImages.includes(String(product.image));

        const infoDiv = document.createElement('div');
        infoDiv.className = 'product-info';
        infoDiv.style.cssText = `
                    padding: 20px;
                    flex-grow: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                `;
        infoDiv.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                        <h3 style="margin: 0; color: #1e3c72; font-size: 1.05em; font-weight: 700; line-height: 1.4; flex-grow: 1;">${product.name}</h3>
                        <span style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.75em; font-weight: 700; white-space: nowrap;">�? ?�?�???�</span>
                    </div>
                    <p style="color: #999; font-size: 0.85em; margin: 0; font-weight: 500;">??�� ${product.category}</p>
                    <p style="color: #666; font-size: 0.9em; margin: 5px 0 0 0; line-height: 1.5; flex-grow: 1;">${(product.description || '').substring(0, 60)}...</p>
                    <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid #eee;">
                        <div class="product-price" style="font-size: 1.4em; font-weight: 800; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">${product.price} ?�.?�</div>
                        <div style="display: flex; gap: 8px;">
                            <button onclick="addProductToCart('${product.id}', '${(product.name || '').replace(/'/g, "\\'")}', ${product.price}, '${(product.image || '').replace(/'/g, "\\'")}')" style="width: 44px; height: 44px; border: 2px solid #667eea; background: white; color: #667eea; border-radius: 10px; cursor: pointer; font-size: 1.2em; transition: all 0.3s; font-weight: 700;">??��</button>
                            <button onclick="alert('�?��? ???�?? ?�?�?�???� ?�?�?�?�???� ?�?�?�???�?�?�')" style="width: 44px; height: 44px; border: 2px solid #ffc107; background: white; color: #ffc107; border-radius: 10px; cursor: pointer; font-size: 1.2em; transition: all 0.3s;">�?��?</button>
                        </div>
                    </div>
                    ${btn}
                `;

        if (hasImage) {
          const imgContainer = document.createElement('div');
          imgContainer.style.cssText = `
                        position: relative;
                        width: 100%;
                        height: 220px;
                        background: #f5f5f5;
                        overflow: hidden;
                    `;

          const img = document.createElement('img');
          img.src = product.image;
          img.alt = product.name;
          img.style.cssText = `
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        transition: transform 0.4s ease;
                    `;
          img.onerror = function () {
            this.src = 'https://via.placeholder.com/280x220?text=?�?�?�?�';
          };

          imgContainer.appendChild(img);
          card.appendChild(imgContainer);

          card.addEventListener('mouseover', function () {
            img.style.transform = 'scale(1.08)';
            this.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.25)';
            this.style.transform = 'translateY(-5px)';
          });
          card.addEventListener('mouseout', function () {
            img.style.transform = 'scale(1)';
            this.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
            this.style.transform = 'translateY(0)';
          });
        }

        card.appendChild(infoDiv);
        list.appendChild(card);
      });

      // animation style
      if (!qs('featured-animation-style')) {
        const style = document.createElement('style');
        style.id = 'featured-animation-style';
        style.textContent = `
                    @keyframes slideUpFeatured {
                        from { opacity: 0; transform: translateY(30px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                `;
        document.head.appendChild(style);
      }

      featuredSection.innerHTML = '';
      featuredSection.appendChild(list);
    })
    .catch((err) => {
      console.error('?�?�?� ???? loadFeaturedProducts:', err);
      try {
        featuredSection.innerHTML =
          '<p style="text-align: center; color: #999;">?�?�?� ???? ???�?�???� ?�?�?�?�???�?�??</p>';
      } catch (e) {}
    });
}

// Category images and emojis configuration
const categoryImages = {
  '?�?�?�': 'assets/images/sofa.jpg',
  '?�?�?�?�': 'assets/images/category-img-1.png',
  '?�?�?�?�??': 'assets/images/Design-Chair-s.jpg',
  '?�?�?�???�': 'assets/images/Ergonomic-Office-s.jpg',
  '?�?�?�?�?�??': 'assets/images/10.jpg',
  '?�???�?�?�': 'assets/images/3.jpg',
  '?�?�?�???�': 'assets/images/01.png',
  '?�?�?�?�?�': 'assets/images/category-img-4.jpg'
};

const categoryEmojis = {
  '?�?�?�': '??���?',
  '?�?�?�?�': '???�',
  '?�?�?�?�??': '???�',
  '?�?�?�???�': '??��',
  '?�?�?�?�?�??': '??��',
  '?�???�?�?�': '✨',
  '?�?�?�???�': '??�?',
  '?�?�?�?�?�': '??���?'
};

// Load home categories dynamically
function loadHomeCategories() {
  console.log('??�� loadHomeCategories started');
  const grid = document.getElementById('home-categories-grid');
  if (!grid) {
    console.error('�?� grid element not found!');
    return;
  }

  console.log('✅ Grid element found, fetching products...');
  fetchJson('data/products.json')
    .then((products) => {
      console.log(
        '??�� Products received:',
        Array.isArray(products) ? products.length : 'unknown',
        'items',
        products
      );

      if (!products || products.length === 0) {
        console.warn('�?��? No products received');
        grid.innerHTML =
          '<p style="grid-column: 1/-1; text-align: center; color: #999; padding: 40px;">?�?� ???�?�?� ?�?�???�?�??</p>';
        return;
      }

      // Extract unique categories
      const categories = [...new Set(products.map((p) => p.category))].sort();
      console.log('???��? Categories found:', categories);

      grid.innerHTML = '';

      categories.forEach((category, index) => {
        console.log(`Creating card for: ${category}`);
        const card = document.createElement('div');
        card.className = 'category-card';
        card.style.cursor = 'pointer';
        card.style.animation = `fadeInUp 0.6s ease-out forwards`;
        card.style.animationDelay = `${index * 0.1}s`;
        card.style.opacity = '0';

        const imageUrl =
          categoryImages[category] ||
          products.find((p) => p.category === category)?.image ||
          'assets/images/category-img-1.png';
        const emoji = categoryEmojis[category] || '??��';

        const titleHTML = `<span class="category-emoji">${emoji}</span><span>${category}</span>`;

        card.innerHTML = `
                    <img src="${imageUrl}" alt="${category}" class="category-image" onerror="this.src='https://via.placeholder.com/240x200?text=${category}'">
                    <h3 style="width: 100%; padding: 20px 15px; margin: 0;">${titleHTML}</h3>
                `;

        card.addEventListener('click', () => {
          console.log('???� Category clicked:', category);
          setTimeout(() => {
            if (typeof selectCategoryFromHome === 'function') {
              selectCategoryFromHome(category);
            } else {
              console.error('�?� selectCategoryFromHome not found');
            }
          }, 50);
        });

        grid.appendChild(card);
      });

      console.log('✅ Categories loaded successfully, count:', grid.children.length);
    })
    .catch((err) => {
      console.error('�?� Error fetching categories:', err);
      grid.innerHTML =
        '<p style="grid-column: 1/-1; text-align: center; color: #e74c3c; padding: 40px;">�?��? Error loading categories: ' +
        err.message +
        '</p>';
    });
}

// Initialize categories - Enhanced implementation
function initializeCategories() {
  console.log('??�? initializeCategories called');
  const grid = document.getElementById('home-categories-grid');
  if (!grid) {
    console.error('�?� Grid element not found!');
    return false;
  }
  console.log('✅ loadHomeCategories will be called');
  loadHomeCategories();
  return true;
}

// ???�?�???� ?�?�?�?�???�?�?? ?�?�?� ?????� ?�?�?�???�?�
function loadShopProducts() {
  const list = document.getElementById('product-list');
  if (!list) return;

  fetch('data/products.json')
    .then((response) => {
      if (!response.ok) throw new Error('Failed to load products');
      return response.json();
    })
    .then((products) => {
      list.innerHTML = '';

      if (!products || products.length === 0) {
        list.innerHTML =
          '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #999;">لا توجد منتجات متاحة حالياً</div>';
        return;
      }

      products.forEach((product) => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const img = document.createElement('img');
        img.src = product.image;
        img.alt = product.name;
        img.style.cssText = 'width: 100%; height: 240px; object-fit: cover; display: block;';
        img.onerror = function () {
          this.src = 'https://via.placeholder.com/270x240?text=' + encodeURIComponent(product.name);
        };

        const infoDiv = document.createElement('div');
        infoDiv.className = 'product-info';
        infoDiv.style.cssText = 'padding: 25px;';

        const title = document.createElement('h3');
        title.textContent = product.name;
        title.style.cssText =
          'color: #0f2027; margin: 0 0 12px 0; font-size: 1.15em; font-weight: 700;';

        const category = document.createElement('p');
        category.textContent = '📦 ' + product.category;
        category.style.cssText =
          'color: #999; font-size: 0.9em; margin: 5px 0; margin-bottom: 15px;';

        const desc = document.createElement('p');
        desc.textContent = product.description || '';
        desc.style.cssText =
          'color: #666; font-size: 0.95em; margin: 5px 0; line-height: 1.6; flex-grow: 1;';

        const price = document.createElement('div');
        price.className = 'product-price';
        price.textContent = product.price + ' ج.م';
        price.style.cssText =
          'color: #667eea; font-size: 1.6em; font-weight: 800; margin: 20px 0 15px 0;';

        const btn = document.createElement('button');
        btn.textContent = '➕ أضف للسلة';
        btn.style.cssText =
          'width: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 14px 20px; border-radius: 8px; cursor: pointer; font-weight: 700; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);';
        btn.onmouseover = function () {
          this.style.transform = 'translateY(-3px)';
          this.style.boxShadow = '0 10px 28px rgba(102, 126, 234, 0.4)';
        };
        btn.onmouseout = function () {
          this.style.transform = 'translateY(0)';
          this.style.boxShadow = 'none';
        };
        btn.onclick = function () {
          if (typeof CartManager !== 'undefined') {
            CartManager.addToCart({
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              addedAt: new Date().toISOString()
            });
            if (typeof CartManager !== 'undefined' && CartManager.updateCartCount)
              CartManager.updateCartCount();
            alert('✅ تم إضافة ' + product.name + ' للسلة!');
          }
        };

        infoDiv.appendChild(title);
        infoDiv.appendChild(category);
        infoDiv.appendChild(desc);
        infoDiv.appendChild(price);
        infoDiv.appendChild(btn);

        card.appendChild(img);
        card.appendChild(infoDiv);
        list.appendChild(card);
      });

      console.log('✅ تم تحميل ' + products.length + ' منتج بنجاح');
    })
    .catch((err) => {
      console.error('❌ خطأ في تحميل المنتجات:', err);
      list.innerHTML =
        '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #ff4757;">حدث خطأ في تحميل المنتجات</div>';
    });
}

// Select category from home
function selectCategoryFromHome(category) {
  selectedCategory = category;
  showSection('shop');
}

// Display categories in the shop - expects a container with id 'categories-container'
function displayCategoriesInShop(products) {
  const categoriesContainer =
    qs('categories-container') || qs('categories-grid') || qs('categoriesGrid');
  if (!categoriesContainer) return;

  const categories = [...new Set(products.map((p) => p.category))].sort();
  categoriesContainer.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.textContent = '??�� ?�?�?�?�';
  allBtn.addEventListener('click', () => {
    selectedCategory = null;
    updateCategoryButtons();
    loadShopProducts();
  });
  categoriesContainer.appendChild(allBtn);

  categories.forEach((category) => {
    const btn = document.createElement('button');
    btn.textContent = category;
    btn.addEventListener('click', () => {
      selectedCategory = category;
      updateCategoryButtons();
      loadShopProducts();
    });
    categoriesContainer.appendChild(btn);
  });

  updateCategoryButtons();
}

function updateCategoryButtons() {
  const buttons = document.querySelectorAll(
    '#categories-container button, #categories-grid button'
  );
  buttons.forEach((btn) => {
    const isAllBtn = btn.textContent === '??�� ?�?�?�?�';
    const isCategoryBtn = btn.textContent === selectedCategory;
    const isActive = (isAllBtn && !selectedCategory) || (isCategoryBtn && selectedCategory);
    btn.style.background = isActive ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white';
    btn.style.color = isActive ? 'white' : '#666';
    btn.style.borderColor = isActive ? '#667eea' : '#ddd';
  });
}

function addProductToCart(id, name, price, image) {
  const item = {
    id,
    name,
    price: parseFloat(price),
    image,
    addedAt: new Date().toISOString()
  };
  if (typeof CartManager !== 'undefined' && CartManager.addToCart) {
    CartManager.addToCart(item);
    updateCartCount();

    // فتح السلة وعرض البيانات
    showSection('cart');
    setTimeout(() => {
      if (typeof displayCart === 'function') {
        displayCart();
      }
      document.querySelector('.cart-container')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  } else {
    console.warn('CartManager not available');
  }
}

// Initialize on DOMContentLoaded safely
document.addEventListener('DOMContentLoaded', function () {
  // Ensure there are placeholder elements to avoid missing-element errors on pages that don't include shop/home
  if (!qs('product-list')) {
    const ph = document.createElement('div');
    ph.id = 'product-list';
    ph.style.display = 'none';
    document.body.appendChild(ph);
  }
  if (!qs('categories-grid') && qs('home-categories-grid')) {
    // create a non-visible alias so scripts referencing categories-grid won't error
    const alias = qs('home-categories-grid').cloneNode(true);
    alias.id = 'categories-grid';
    alias.style.display = 'none';
    qs('home-categories-grid').after(alias);
  } else if (!qs('categories-grid')) {
    const ph2 = document.createElement('div');
    ph2.id = 'categories-grid';
    ph2.style.display = 'none';
    document.body.appendChild(ph2);
  }

  // Call initializers
  loadFeaturedProducts();
  loadShopProducts();
  // Initialize categories if grid exists
  const grid = document.getElementById('home-categories-grid');
  if (grid) {
    console.log('تم تهيئة الفئات من DOMContentLoaded');
    setTimeout(() => initializeCategories(), 50);
  }
  try {
    if (typeof CartManager !== 'undefined' && CartManager.updateCartCount)
      CartManager.updateCartCount();
  } catch (e) {}
});

// Listen for product updates
window.addEventListener('productsUpdated', function () {
  loadFeaturedProducts();
  loadShopProducts();
});

// ============================================
// ORDER FORM HANDLER
// ============================================

document.addEventListener('DOMContentLoaded', function () {
  const orderForm = document.getElementById('quick-order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', handleQuickOrderSubmit);
  }
});

function handleQuickOrderSubmit(e) {
  e.preventDefault();

  try {
    const name = document.getElementById('order-name').value.trim();
    const phone = document.getElementById('order-phone').value.trim();
    const address = document.getElementById('order-address').value.trim();
    const email = document.getElementById('order-email').value.trim();
    const details = document.getElementById('order-details').value.trim();
    const agreeTerms = document.getElementById('agree-terms').checked;

    // Validation
    if (!name || !phone || !address || !details) {
      showOrderMessage('⚠️ يرجى ملء جميع الحقول المطلوبة', 'warning');
      return;
    }

    if (!agreeTerms) {
      showOrderMessage('⚠️ يجب الموافقة على الشروط والأحكام', 'warning');
      return;
    }

    // Save order to localStorage
    const orders = JSON.parse(localStorage.getItem('customer_orders') || '[]');
    const newOrder = {
      id: 'ORD-' + Date.now(),
      name: name,
      phone: phone,
      email: email,
      address: address,
      details: details,
      date: new Date().toLocaleString('ar-SA'),
      status: 'جديد'
    };

    orders.push(newOrder);
    localStorage.setItem('customer_orders', JSON.stringify(orders));

    // Show success message
    showOrderMessage(
      '✅ تم استقبال طلبك بنجاح!\n\nرقم الطلب: ' +
        newOrder.id +
        '\n\nسيتم التواصل معك قريباً على الرقم: ' +
        phone,
      'success'
    );

    // Send notification (simulated)
    console.log('طلب جديد:', newOrder);

    // Clear cart after successful order
    if (typeof CartManager !== 'undefined' && CartManager.clearCart) {
      CartManager.clearCart();
    }

    // Reset form
    document.getElementById('quick-order-form').reset();

    // Clear order details for next order
    document.getElementById('order-details').value = '';

    // Open cart after successful order
    setTimeout(() => {
      showSection('cart');
      if (typeof displayCart === 'function') {
        displayCart();
      }
      document.querySelector('.cart-container')?.scrollIntoView({ behavior: 'smooth' });
    }, 1500);
  } catch (error) {
    console.error('Error submitting order:', error);
    showOrderMessage('❌ حدث خطأ في إرسال الطلب. حاول مرة أخرى', 'error');
  }
}

function showOrderMessage(message, type = 'success') {
  const responseDiv = document.getElementById('order-response');
  if (!responseDiv) return;

  const colors = {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b'
  };

  responseDiv.style.display = 'block';
  responseDiv.style.backgroundColor = colors[type] + '20';
  responseDiv.style.borderRight = '4px solid ' + colors[type];
  responseDiv.style.color = colors[type];
  responseDiv.textContent = message;

  setTimeout(() => {
    responseDiv.style.display = 'none';
  }, 5000);
}

// ============================================
// DISPLAY MY ORDERS - سجل الطلبات
// ============================================

function displayMyOrders() {
  const orders = JSON.parse(localStorage.getItem('customer_orders') || '[]');
  const tbody = document.getElementById('orders-history-body');

  if (!tbody) return;

  tbody.innerHTML = '';

  if (orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="padding: 30px; text-align: center; color: #999">
          <i class="fas fa-inbox" style="font-size: 2em; margin-bottom: 10px; display: block"></i>
          <p>لا توجد طلبات مسجلة بعد</p>
        </td>
      </tr>
    `;
    return;
  }

  orders.forEach((order) => {
    const date = new Date(parseInt(order.id.split('-')[1])).toLocaleDateString('ar-SA');
    const row = document.createElement('tr');
    row.style.borderBottom = '1px solid #ddd';
    row.style.transition = 'background 0.3s';

    row.onmouseover = () => (row.style.background = '#f5f5f5');
    row.onmouseout = () => (row.style.background = 'transparent');

    const statusBadge =
      order.status === 'جديد' ? '🆕' : order.status === 'جاري المعالجة' ? '⏳' : '✅';

    row.innerHTML = `
      <td style="padding: 14px; text-align: right; font-weight: 600; color: #667eea">${order.id}</td>
      <td style="padding: 14px; text-align: right; color: #666">${order.date}</td>
      <td style="padding: 14px; text-align: right">
        <span style="background: #fff3cd; color: #856404; padding: 6px 12px; border-radius: 20px; font-size: 0.9em; font-weight: 600">
          ${statusBadge} ${order.status}
        </span>
      </td>
      <td style="padding: 14px; text-align: right">
        <button 
          onclick="viewOrderDetails('${order.id}')"
          style="
            background: #667eea;
            color: white;
            border: none;
            padding: 8px 14px;
            border-radius: 6px;
            cursor: pointer;
            margin-left: 8px;
            font-weight: 600;
            font-size: 0.9em;
            transition: all 0.3s;
          "
          onmouseover="this.style.background = '#764ba2'; this.style.transform = 'scale(1.05)'"
          onmouseout="this.style.background = '#667eea'; this.style.transform = 'scale(1)'"
        >
          👁️ عرض
        </button>
        <button 
          onclick="deleteMyOrder('${order.id}')"
          style="
            background: #ff4757;
            color: white;
            border: none;
            padding: 8px 14px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.9em;
            transition: all 0.3s;
          "
          onmouseover="this.style.background = '#ff3838'; this.style.transform = 'scale(1.05)'"
          onmouseout="this.style.background = '#ff4757'; this.style.transform = 'scale(1)'"
        >
          🗑️ حذف
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function viewOrderDetails(orderId) {
  const orders = JSON.parse(localStorage.getItem('customer_orders') || '[]');
  const order = orders.find((o) => o.id === orderId);

  if (!order) return;

  const detailsText = `
📋 تفاصيل الطلب
━━━━━━━━━━━━━━━━━━━━
🆔 رقم الطلب: ${order.id}
👤 الاسم: ${order.name}
📱 الموبايل: ${order.phone}
📧 البريد: ${order.email || 'لم يتم تحديده'}
📍 العنوان: ${order.address}
📅 التاريخ: ${order.date}
📊 الحالة: ${order.status}
━━━━━━━━━━━━━━━━━━━━
📝 تفاصيل المنتجات:
${order.details}`;

  alert(detailsText);
}

function deleteMyOrder(orderId) {
  if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;

  let orders = JSON.parse(localStorage.getItem('customer_orders') || '[]');
  orders = orders.filter((o) => o.id !== orderId);
  localStorage.setItem('customer_orders', JSON.stringify(orders));

  displayMyOrders();
  alert('✓ تم حذف الطلب بنجاح');
}
