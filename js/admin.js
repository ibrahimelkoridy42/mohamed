// Simple Admin panel for editing product name and price (client-side, stored in localStorage)
document.addEventListener('DOMContentLoaded', function () {
  const adminBtn = document.getElementById('admin-button');
  if (!adminBtn) return;

  adminBtn.addEventListener('click', openAdminPanel);

  async function openAdminPanel() {
    if (document.getElementById('admin-overlay')) {
      document.getElementById('admin-overlay').style.display = 'flex';
      return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'admin-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:20px';

    const panel = document.createElement('div');
    panel.id = 'admin-panel';
    panel.style.cssText =
      'width:100%;max-width:980px;background:#fff;border-radius:12px;overflow:auto;max-height:90vh;padding:18px 18px 30px;direction:rtl;text-align:right;font-family:inherit';

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3 style="margin:0">لوحة تحكم المنتجات — تحرير الاسم والسعر</h3>
        <div>
          <button id="admin-refresh" style="margin-left:8px;padding:8px 12px">🔄 إعادة تحميل</button>
          <button id="admin-close" style="padding:8px 12px;background:#ff4757;color:#fff;border:none;border-radius:6px;cursor:pointer">إغلاق</button>
        </div>
      </div>
      <div id="admin-content">جاري التحميل...</div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-start">
        <button id="admin-save-all" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:#fff;padding:10px 16px;border-radius:8px;border:none;cursor:pointer">حفظ الكل</button>
        <button id="admin-reset" style="padding:10px 16px;border-radius:8px;border:1px solid #ddd;cursor:pointer">إعادة القيم الأصلية</button>
      </div>
    `;

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    document
      .getElementById('admin-close')
      .addEventListener('click', () => (overlay.style.display = 'none'));
    document.getElementById('admin-refresh').addEventListener('click', renderProducts);
    document.getElementById('admin-save-all').addEventListener('click', saveAll);
    document.getElementById('admin-reset').addEventListener('click', resetOverrides);

    let originalProducts = [];

    async function renderProducts() {
      const content = document.getElementById('admin-content');
      content.innerHTML = 'جاري التحميل...';
      try {
        const base = await fetchJson('data/products.json');
        originalProducts = Array.isArray(base) ? base : [];

        // Load modified if exists
        let modified = null;
        try {
          modified = JSON.parse(localStorage.getItem('products_modified') || 'null');
        } catch (e) {}

        const products = Array.isArray(modified) && modified.length ? modified : originalProducts;

        const table = document.createElement('div');
        table.style.cssText = 'display:grid;grid-template-columns:1fr;gap:8px';

        products.forEach((p) => {
          const row = document.createElement('div');
          row.style.cssText =
            'display:flex;align-items:center;gap:10px;border:1px solid #eee;padding:12px;border-radius:8px;flex-wrap:wrap';

          row.innerHTML = `
            <div style="flex:0 0 60px;font-weight:700;color:#333">#${p.id}</div>
            <div style="flex:1 1 240px">
              <label style="display:block;font-size:0.85em;color:#666;margin-bottom:4px">الاسم</label>
              <input data-prod-id="${p.id}" data-field="name" value="${(p.name || '').replace(/"/g, '&quot;')}" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:6px" />
            </div>
            <div style="width:160px">
              <label style="display:block;font-size:0.85em;color:#666;margin-bottom:4px">السعر</label>
              <input data-prod-id="${p.id}" data-field="price" value="${p.price}" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:6px" />
            </div>
            <div style="width:120px;display:flex;gap:6px">
              <button data-action="save" data-id="${p.id}" style="padding:8px 10px;background:#10b981;color:#fff;border:none;border-radius:6px;cursor:pointer">حفظ</button>
              <button data-action="restore" data-id="${p.id}" style="padding:8px 10px;background:#f59e0b;color:#fff;border:none;border-radius:6px;cursor:pointer">استعادة</button>
            </div>
          `;

          table.appendChild(row);
        });

        content.innerHTML = '';
        content.appendChild(table);

        // attach listeners for per-row buttons
        content.querySelectorAll('button[data-action="save"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            saveOne(id);
          });
        });
        content.querySelectorAll('button[data-action="restore"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            restoreOne(id);
          });
        });
      } catch (err) {
        content.innerHTML = '<div style="color:#c00">حدث خطأ أثناء تحميل المنتجات.</div>';
        console.error('admin panel load error', err);
      }
    }

    function getInputs() {
      const inputs = Array.from(document.querySelectorAll('#admin-content input'));
      const map = {};
      inputs.forEach((inp) => {
        const id = inp.getAttribute('data-prod-id');
        const field = inp.getAttribute('data-field');
        if (!map[id]) map[id] = {};
        map[id][field] = inp.value;
      });
      return map;
    }

    function saveOne(id) {
      const inputs = getInputs();
      const entry = inputs[id];
      if (!entry) return;
      const base = originalProducts.slice();
      const productsModified = base.map((p) => ({ ...p }));
      const idx = productsModified.findIndex((x) => String(x.id) === String(id));
      if (idx === -1) return;
      // apply values
      productsModified[idx].name = entry.name || productsModified[idx].name;
      productsModified[idx].price = Number(entry.price) || productsModified[idx].price;
      localStorage.setItem('products_modified', JSON.stringify(productsModified));
      window.dispatchEvent(new Event('productsUpdated'));
      alert('✓ تم حفظ التغيير للمنتج #' + id);
    }

    function restoreOne(id) {
      try {
        const base = originalProducts.slice();
        let modified = JSON.parse(localStorage.getItem('products_modified') || 'null');
        if (!Array.isArray(modified)) modified = base;
        const idx = modified.findIndex((x) => String(x.id) === String(id));
        const orig = base.find((x) => String(x.id) === String(id));
        if (idx !== -1 && orig) {
          modified[idx].name = orig.name;
          modified[idx].price = orig.price;
          localStorage.setItem('products_modified', JSON.stringify(modified));
          renderProducts();
          window.dispatchEvent(new Event('productsUpdated'));
          alert('✓ تم استعادة القيم الأصلية للمنتج #' + id);
        }
      } catch (e) {
        console.error(e);
      }
    }

    function saveAll() {
      const inputs = getInputs();
      const base = originalProducts.slice();
      const modified = base.map((p) => ({ ...p }));
      Object.keys(inputs).forEach((id) => {
        const idx = modified.findIndex((x) => String(x.id) === String(id));
        if (idx !== -1) {
          if (inputs[id].name != null) modified[idx].name = inputs[id].name;
          if (inputs[id].price != null)
            modified[idx].price = Number(inputs[id].price) || modified[idx].price;
        }
      });
      localStorage.setItem('products_modified', JSON.stringify(modified));
      window.dispatchEvent(new Event('productsUpdated'));
      alert('✓ تم حفظ جميع التغييرات');
    }

    function resetOverrides() {
      if (!confirm('هل تريد فعلاً استعادة جميع القيم الأصلية وإزالة التغييرات؟')) return;
      localStorage.removeItem('products_modified');
      renderProducts();
      window.dispatchEvent(new Event('productsUpdated'));
      alert('✓ تم استعادة جميع القيم الأصلية');
    }

    // initial render
    renderProducts();
  }
});
