// =====================================================
// ظ†ط¸ط§ظ… ط§ظ„ط³ظ„ط© ط§ظ„ظ…ط­ط³ظ‘ظ† ظ„ظ„ظ…ط³طھط®ط¯ظ…ظٹظ† ط§ظ„ظ…ط³ط¬ظ„ظٹظ†
// =====================================================

const UserCartManager = {
    /**
     * ط§ظ„ط­طµظˆظ„ ط¹ظ„ظ‰ ظ…ظپطھط§ط­ ط§ظ„ط³ظ„ط© ط§ظ„ط®ط§طµ ط¨ط§ظ„ظ…ط³طھط®ط¯ظ…
     */
    getCartKey() {
        const user = getCurrentUser();
        return user ? `cart_${user.id}` : 'cart_guest';
    },

    /**
     * ط§ظ„ط­طµظˆظ„ ط¹ظ„ظ‰ ط³ظ„ط© ط§ظ„ظ…ط³طھط®ط¯ظ…
     */
    getCart() {
        const cartKey = this.getCartKey();
        return JSON.parse(localStorage.getItem(cartKey)) || [];
    },

    /**
     * ط­ظپط¸ ط§ظ„ط³ظ„ط©
     */
    saveCart(cart) {
        const cartKey = this.getCartKey();
        localStorage.setItem(cartKey, JSON.stringify(cart));
        this.updateCartCount();
        window.dispatchEvent(new CustomEvent('cartUpdated'));
    },

    /**
     * ط¥ط¶ط§ظپط© ظ…ظ†طھط¬ ظ„ظ„ط³ظ„ط©
     */
    addToCart(product) {
        const cart = this.getCart();
        const productData = {
            id: product.id || `product_${Date.now()}`,
            name: product.name,
            price: product.price,
            image: product.image || '',
            addedAt: new Date().toISOString()
        };
        cart.push(productData);
        this.saveCart(cart);
        return true;
    },

    /**
     * ط¥ط²ط§ظ„ط© ظ…ظ†طھط¬ ظ…ظ† ط§ظ„ط³ظ„ط©
     */
    removeFromCart(index) {
        const cart = this.getCart();
        if (index >= 0 && index < cart.length) {
            cart.splice(index, 1);
            this.saveCart(cart);
            return true;
        }
        return false;
    },

    /**
     * ظ†ظ‚ظ„ ظ…ظ†طھط¬ ظ…ظ† ط§ظ„ط³ظ„ط© ط¥ظ„ظ‰ ظ‚ط§ط¦ظ…ط© ط§ظ„ظ…ط­ظپظˆط¸ط§طھ (Wishlist)
     */
    moveToWishlist(index) {
        const cart = this.getCart();
        if (index >= 0 && index < cart.length) {
            const product = cart[index];
            const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            
            // ط§ظ„طھط­ظ‚ظ‚ ظ…ظ† ط¹ط¯ظ… ظˆط¬ظˆط¯ ط§ظ„ظ…ظ†طھط¬ ط¨ط§ظ„ظپط¹ظ„
            if (!wishlist.find(p => p.id === product.id)) {
                product.addedToWishlistAt = new Date().toISOString();
                wishlist.push(product);
                localStorage.setItem('wishlist', JSON.stringify(wishlist));
            }
            
            // ط¥ط²ط§ظ„ط© ظ…ظ† ط§ظ„ط³ظ„ط©
            this.removeFromCart(index);
            return true;
        }
        return false;
    },

    /**
     * ط§ظ„ط­طµظˆظ„ ط¹ظ„ظ‰ ظ‚ط§ط¦ظ…ط© ط§ظ„ظ…ط­ظپظˆط¸ط§طھ
     */
    getWishlist() {
        return JSON.parse(localStorage.getItem('wishlist') || '[]');
    },

    /**
     * ط¥ط¶ط§ظپط© ظ…ظ†طھط¬ ظ…ظ† Wishlist ظ„ظ„ط³ظ„ط©
     */
    addWishlistToCart(index) {
        const wishlist = this.getWishlist();
        if (index >= 0 && index < wishlist.length) {
            const product = wishlist[index];
            product.addedAt = new Date().toISOString();
            this.addToCart(product);
            
            // ط¥ط²ط§ظ„ط© ظ…ظ† Wishlist
            wishlist.splice(index, 1);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            return true;
        }
        return false;
    },

    /**
     * طھظپط±ظٹط؛ ط§ظ„ط³ظ„ط©
     */
    clearCart() {
        const cartKey = this.getCartKey();
        localStorage.removeItem(cartKey);
        this.updateCartCount();
        window.dispatchEvent(new CustomEvent('cartUpdated'));
    },

    /**
     * ط§ظ„ط­طµظˆظ„ ط¹ظ„ظ‰ ط¹ط¯ط¯ ط§ظ„ط¹ظ†ط§طµط± ظپظٹ ط§ظ„ط³ظ„ط©
     */
    getCartCount() {
        return this.getCart().length;
    },

    /**
     * ط­ط³ط§ط¨ ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ط³ظ„ط©
     */
    getCartTotal() {
        const cart = this.getCart();
        return cart.reduce((sum, item) => sum + (item.price || 0), 0);
    },

    /**
     * طھط­ط¯ظٹط« ط¹ط¯ظ‘ط§ط¯ ط§ظ„ط³ظ„ط© ط¹ظ„ظ‰ ط§ظ„ظˆط§ط¬ظ‡ط©
     */
    updateCartCount() {
        const count = this.getCartCount();
        const cartBadges = document.querySelectorAll('.cart-count');
        cartBadges.forEach(badge => {
            if (count > 0) {
                badge.textContent = count;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        });
    },

    /**
     * ط¥طھظ…ط§ظ… ط§ظ„ط´ط±ط§ط، ظˆط­ظپط¸ ط§ظ„ط·ظ„ط¨
     */
    checkout() {
        const user = getCurrentUser();
        if (!user) {
            alert('âڑ ï¸ڈ ظٹط¬ط¨ طھط³ط¬ظٹظ„ ط§ظ„ط¯ط®ظˆظ„ ظ„ط¥طھظ…ط§ظ… ط§ظ„ط´ط±ط§ط،');
            window.location.href = 'login-register.html';
            return false;
        }

        const cart = this.getCart();
        if (cart.length === 0) {
            alert('â‌Œ ط§ظ„ط³ظ„ط© ظپط§ط±ط؛ط©!');
            return false;
        }

        const total = this.getCartTotal();
        
        // ط­ظپط¸ ط§ظ„ط·ظ„ط¨ ظپظٹ ط¨ظٹط§ظ†ط§طھ ط§ظ„ظ…ط³طھط®ط¯ظ…
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === user.id);
        
        if (userIndex > -1) {
            if (!users[userIndex].orders) {
                users[userIndex].orders = [];
            }

            const order = {
                id: `order_${Date.now()}`,
                date: new Date().toISOString(),
                items: cart,
                total: total,
                status: 'pending'
            };

            users[userIndex].orders.push(order);
            localStorage.setItem('users', JSON.stringify(users));

            // ط¥ط¸ظ‡ط§ط± ط±ط³ط§ظ„ط© ظ†ط¬ط§ط­ ظˆطھظپط±ظٹط؛ ط§ظ„ط³ظ„ط©
            const message = `
âœ… طھظ… ط§ط³طھظ‚ط¨ط§ظ„ ط·ظ„ط¨ظٹطھظƒ ط¨ظ†ط¬ط§ط­!

ًں“¦ ط±ظ‚ظ… ط§ظ„ط·ظ„ط¨: ${order.id}
ًں“… ط§ظ„طھط§ط±ظٹط®: ${new Date(order.date).toLocaleString('ar-EG')}
ًں’° ط§ظ„ظ…ط¨ظ„ط؛: ${total} ط¬.ظ…
ًں“ٹ ط¹ط¯ط¯ ط§ظ„ظ…ظ†طھط¬ط§طھ: ${cart.length}

ط´ظƒط±ط§ظ‹ ظ„طھط³ظˆظ‚ظƒ ظ…ط¹ظ†ط§! ًںژ‰
ط³ظٹطھظ… ط§ظ„طھظˆط§طµظ„ ظ…ط¹ظƒ ظ‚ط±ظٹط¨ط§ظ‹ ظ„طھط£ظƒظٹط¯ ط§ظ„ط·ظ„ط¨`;
            
            alert(message);
            
            // طھظ†ظ‚ظٹط© ط§ظ„ط³ظ„ط©
            this.clearCart();
            
            return true;
        }

        return false;
    }
};

// طھط³ط¬ظٹظ„ ط§ظ„ظ€ UserCartManager ظƒظ†ط³ط®ط© ط®ط§طµط© ط¨ط§ظ„ظ…ط³طھط®ط¯ظ… ظˆطھط¬ظ†ظ‘ط¨ ط¥ط¹ط§ط¯ط© طھط¹ط±ظٹظپ CartManager
if (typeof window !== 'undefined') {
    window.UserCartManager = window.UserCartManager || UserCartManager;
    if (!window.CartManager) window.CartManager = window.UserCartManager;
}

// طھط­ط¯ظٹط« ط¹ط¯ظ‘ط§ط¯ ط§ظ„ط³ظ„ط© ط¹ظ†ط¯ طھط­ظ…ظٹظ„ ط§ظ„طµظپط­ط©
document.addEventListener('DOMContentLoaded', function() {
    UserCartManager.updateCartCount();
});

// طھط­ط¯ظٹط« ط¹ط¯ظ‘ط§ط¯ ط§ظ„ط³ظ„ط© طھظ„ظ‚ط§ط¦ظٹط§ظ‹ ط¹ظ†ط¯ طھط³ط¬ظٹظ„ ط§ظ„ط¯ط®ظˆظ„/ط§ظ„ط®ط±ظˆط¬
window.addEventListener('storage', function() {
    UserCartManager.updateCartCount();
});
