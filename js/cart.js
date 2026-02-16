// ط¥ط¯ط§ط±ط© ط³ظ„ط© ط§ظ„ظ…ط´طھط±ظٹط§طھ

function loadCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartContent = document.getElementById('cart-content');
    
    if (cart.length === 0) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <h2>ًں›’ ط³ظ„طھظƒ ظپط§ط±ط؛ط©</h2>
                <p>ظ„ظ… طھط¶ظپ ط£ظٹ ظ…ظ†طھط¬ط§طھ ط¥ظ„ظ‰ ط§ظ„ط³ظ„ط© ط­طھظ‰ ط§ظ„ط¢ظ†</p>
                <button class="back-btn" onclick="window.location.href='shop.html'">â†گ ط§ظ„ط¹ظˆط¯ط© ظ„ظ„ظ…طھط¬ط±</button>
            </div>
        `;
        return;
    }

    // ط­ط³ط§ط¨ ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ
    const total = cart.reduce((sum, item) => sum + (item.price || 0), 0);
    
    // ط¹ط±ط¶ ظ…ظ„ط®طµ ط§ظ„ط³ظ„ط©
    const cartSummary = `
        <div class="cart-summary">
            <p>ًں“¦ ط¹ط¯ط¯ ط§ظ„ظ…ظ†طھط¬ط§طھ: ${cart.length}</p>
            <p>ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ: <strong id="total-price">${total} ط¬.ظ…</strong></p>
        </div>
    `;

    // ط¨ظ†ط§ط، ط¬ط¯ظˆظ„ ط§ظ„ط³ظ„ط©
    let tableHTML = `
        <table class="cart-table">
            <thead>
                <tr>
                    <th>ط§ظ„ط±ظ‚ظ…</th>
                    <th>ط§ط³ظ… ط§ظ„ظ…ظ†طھط¬</th>
                    <th>طھط§ط±ظٹط® ط§ظ„ط¥ط¶ط§ظپط©</th>
                    <th>ط§ظ„ط¥ط¬ط±ط§ط،</th>
                </tr>
            </thead>
            <tbody>
    `;

    cart.forEach((item, index) => {
        const date = new Date(item.addedAt).toLocaleString('ar-EG');
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>${date}</td>
                <td>
                    <button class="remove-btn" onclick="removeFromCart('${item.id}', ${index})">ًں—‘ï¸ڈ ط¥ط²ط§ظ„ط©</button>
                </td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
    `;

    const actionButtons = `
        <div style="text-align: center;">
            <button class="back-btn" onclick="window.location.href='shop.html'">â†گ ط§ظ„ط¹ظˆط¯ط© ظ„ظ„ظ…طھط¬ط±</button>
            <button class="checkout-btn" onclick="checkout()">âœ… ط¥طھظ…ط§ظ… ط§ظ„ط´ط±ط§ط،</button>
        </div>
    `;

    cartContent.innerHTML = cartSummary + tableHTML + actionButtons;
}

function removeFromCart(productId, index) {
    if (confirm('ظ‡ظ„ طھط±ظٹط¯ ط¥ط²ط§ظ„ط© ظ‡ط°ط§ ط§ظ„ظ…ظ†طھط¬ ظ…ظ† ط§ظ„ط³ظ„ط©طں')) {
        CartManager.removeFromCart(index);
        loadCart();
    }
}

function checkout() {
    const cart = CartManager.getCart();
    if (cart.length === 0) {
        alert('â‌Œ ط§ظ„ط³ظ„ط© ظپط§ط±ط؛ط©!');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price || 0), 0);
    const message = `
طھظپط§طµظٹظ„ ط§ظ„ط´ط±ط§ط،:
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
ًں“¦ ط¹ط¯ط¯ ط§ظ„ظ…ظ†طھط¬ط§طھ: ${cart.length}
ط§ظ„ظ…ظ†طھط¬ط§طھ:
${cart.map((item, i) => `${i + 1}. ${item.name} - ${item.price} ط¬.ظ…`).join('\n')}
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ: ${total} ط¬.ظ…
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
ط´ظƒط±ط§ظ‹ ظ„طھط³ظˆظ‚ظƒ ظ…ط¹ظ†ط§! ًںژ‰

(ظ…ظٹط²ط© ط§ظ„ط¯ظپط¹ ظ‚ظٹط¯ ط§ظ„طھط·ظˆظٹط±)
    `;
    alert(message);
    CartManager.clearCart();
    loadCart();
}

// طھط­ظ…ظٹظ„ ط§ظ„ط³ظ„ط© ط¹ظ†ط¯ ظپطھط­ ط§ظ„طµظپط­ط©
document.addEventListener('DOMContentLoaded', loadCart);
