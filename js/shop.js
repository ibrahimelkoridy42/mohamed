// ?�?�?� ?�?�?�?�???�?�?? ?�?� ?�?�?�???�?�?�?? ?�?�?�?�?�???�
const API_URL = "data/products.json";

// ?�???????� ?�???�?�???� ?�?�?�?�???�?�?? ?�?�?�?�?�???� ?�?�?�???�?�???? ?�?�?�?�???�?�
let allProducts = [];
// Note: selectedCategory is declared in main.js

// ?�?�?�?� ?�?�???�?????� ?�?� ?�?�?�???�?� ?�?�?�?�???�???�
function selectCategoryFromHome(category) {
  // ?�?�?�?�?�?� ?�?�?� ?�?�?� ?�?�?�???�?�
  showSection("shop");

  // ???�?????� ?�?�???�?�???? ?�?�?�?�???�?�
  selectedCategory = category;

  // ???�?????� ?�?�?�?� ?�?�?�?�???�?�??
  setTimeout(() => {
    if (allProducts.length > 0) {
      updateActiveButtons();
      const filtered = allProducts.filter((p) => p.category === category);
      displayProducts(filtered);
    }
  }, 100);
}

// ?�?�?�?� ?�?�?�???�?�?�?� ?�?�???�?�?????�?? ?�?� ?�?�?�?�???�?�??
function extractCategories(products) {
  const categories = [...new Set(products.map((p) => p.category))];
  return categories.sort();
}

// ?�?�?�?� ?�?�?� ?�?�???�?�?????�??
function displayCategories(products) {
  const categoriesContainer = document.getElementById("categories-container");
  if (!categoriesContainer) return;

  const categories = extractCategories(products);
  categoriesContainer.innerHTML = "";

  // ?�?� ?�?�?� ?�?�???� ?�?�?�?�???�?�??
  const allBtn = document.createElement("button");
  allBtn.textContent = "??�� ?�?�???� ?�?�?�?�???�?�??";
  allBtn.style.cssText = `
        padding: 12px 20px;
        border: 2px solid #1e3c72;
        background: ${!selectedCategory ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "white"};
        color: ${!selectedCategory ? "white" : "#1e3c72"};
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.95em;
    `;
  allBtn.addEventListener("click", () => {
    selectedCategory = null;
    updateActiveButtons();
    displayProducts(allProducts);
  });
  allBtn.addEventListener("mouseover", function () {
    if (!selectedCategory) {
      this.style.transform = "scale(1.05)";
    }
  });
  allBtn.addEventListener("mouseout", function () {
    if (!selectedCategory) {
      this.style.transform = "";
    }
  });
  categoriesContainer.appendChild(allBtn);

  // ?�?� ?�?�?� ???�?�????
  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.textContent = `???��? ${category}`;
    btn.style.cssText = `
            padding: 12px 20px;
            border: 2px solid #1e3c72;
            background: ${selectedCategory === category ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "white"};
            color: ${selectedCategory === category ? "white" : "#1e3c72"};
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 0.95em;
        `;
    btn.addEventListener("click", () => {
      selectedCategory = category;
      updateActiveButtons();
      const filtered = allProducts.filter((p) => p.category === category);
      displayProducts(filtered);
    });
    btn.addEventListener("mouseover", function () {
      if (selectedCategory !== category) {
        this.style.background = "#f5f5f5";
      }
    });
    btn.addEventListener("mouseout", function () {
      if (selectedCategory !== category) {
        this.style.background = "white";
      }
    });
    categoriesContainer.appendChild(btn);
  });
}

// ?�?�?�?� ???�?�???� ?�?�?�?�?�?�?� ?�?�?�?�?�?�
function updateActiveButtons() {
  const buttons = document.querySelectorAll("#categories-container button");
  buttons.forEach((btn) => {
    const isAllBtn = btn.textContent.includes("?�?�???� ?�?�?�?�???�?�??");
    const isCategoryBtn = btn.textContent.includes(selectedCategory || "");

    const isActive =
      (isAllBtn && !selectedCategory) || (isCategoryBtn && selectedCategory);

    btn.style.background = isActive
      ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      : "white";
    btn.style.color = isActive ? "white" : "#1e3c72";
  });
}

// ?�?�?�?� ?�?�?� ?�?�?�?�???�?�??
function displayProducts(products) {
  const list = document.getElementById("product-list");
  if (!list) return;
  list.innerHTML = "";

  if (!products || products.length === 0) {
    list.innerHTML =
      '<p style="text-align: center; grid-column: 1/-1; padding: 40px; color: #999;">?�?� ???�?�?� ?�?�???�?�?? ???? ?�?�?� ?�?�???�?�????</p>';
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("div");
    card.className = "product-card";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.style.cssText =
      "width: 100%; height: 200px; object-fit: cover; border-radius: 8px;";
    img.onerror = function () {
      this.src = "https://via.placeholder.com/250x200?text=?�?�?�?�";
    };

    const infoDiv = document.createElement("div");
    infoDiv.className = "product-info";
    const safeName = (product.name || "").replace(/'/g, "\\'");
    const safeImage = (product.image || "").replace(/'/g, "\\'");
    const safePrice =
      typeof product.price === "number"
        ? product.price
        : parseFloat(product.price) || 0;
    infoDiv.innerHTML = `
        <h3>${product.name}</h3>
        <p style="color: #999; font-size: 0.9em;">??�� ${product.category}</p>
        <p>${product.description || ""}</p>
        <div class="product-price">${product.price} ?�.?�</div>
        <button onclick="addToCart('${product.id}', '${safeName}', ${safePrice}, '${safeImage}')">??�� ?�?�?? ?�?�?�?�?�</button>
      `;

    card.appendChild(img);
    card.appendChild(infoDiv);
    list.appendChild(card);
  });
}

// ?�?�?�?� ?�???�?�???� ?�?�?�?� ?�?�?�?�???�?�??
function loadShopProducts() {
  fetch(API_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      return res.json();
    })
    .then((products) => {
      allProducts = products || [];
      displayCategories(allProducts);
      displayProducts(allProducts);
    })
    .catch((err) => {
      console.error("?�?�?� ???? ???�?�???� ?�?�?�?�???�?�??:", err);
    });
}

// ???�?�???� ?�?�?�?�???�?�?? ?�?�?� ?????� ?�?�?�???�?�
document.addEventListener("DOMContentLoaded", loadShopProducts);

// ???�?�???� ?�?�?�?�???�?�?? ?�?�?� ?�?�???�?�???� ?�?� ?�?�?�?� ?�?�???�?�?�
window.addEventListener("productsUpdated", loadShopProducts);

function addToCart(id, name, price, image) {
  // ?�?�?�???� ?�?�?�?�???� ?�?�?�?�?� ?�?�?�?�?�?� ?�?�?� ?�?�???�
  const item = {
    id,
    name,
    price: parseFloat(price),
    image,
    addedAt: new Date().toISOString(),
  };
  CartManager.addToCart(item);
  alert(`✅ ???�?? ?�?�?�???� "${name}" ?�?�?� ?�?�?�?�?� ?�?�?�?�?�!`);
}
