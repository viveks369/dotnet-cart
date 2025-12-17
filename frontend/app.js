const API_BASE = 'https://localhost:7051/api/cart';

const fmt = (n) => n.toFixed(2);

async function loadCart() {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    renderCart(data.items, data.summary);
  } catch (err) {
    console.error('Failed to load cart:', err);
    alert('Failed to load cart. Check console.');
  }
}

function renderCart(items, summary) {
  const tbody = document.getElementById('cartTableBody');

  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Cart is empty</td></tr>';
  } else {
    tbody.innerHTML = items.map(item => {
      const subtotal = item.price * item.quantity;
      return `
            <tr>
              <td><strong>${item.productName}</strong></td>
              <td>$${fmt(item.price)}</td>
              <td>
                <input type="number" value="${item.quantity}" min="0" 
                       onchange="updateQty('${item.productName}', this.value)" 
                       style="width:60px; text-align:center;" />
              </td>
              <td>$${fmt(subtotal)}</td>
              <td>
                <button class="btn btn-sm btn-danger" 
                        onclick="removeItem('${item.productName}')">✕</button>
              </td>
            </tr>
          `;
    }).join('');
  }

  document.getElementById('totalItems').textContent = summary.totalItems;
  document.getElementById('subtotal').textContent = fmt(summary.subtotal);
  document.getElementById('discount').textContent = fmt(summary.discount);
  document.getElementById('total').textContent = fmt(summary.total);
}

// Add item
async function addToCart() {
  const name = document.getElementById('productName').value.trim();
  const price = parseFloat(document.getElementById('price').value);
  const qty = parseInt(document.getElementById('quantity').value);

  if (!name || isNaN(price) || price <= 0 || isNaN(qty) || qty <= 0) {
    alert('Please enter valid product info.');
    return;
  }

  try {
    await fetch(`${API_BASE}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productName: name, price, quantity: qty })
    });
    document.getElementById('productName').value = '';
    document.getElementById('price').value = '';
    document.getElementById('quantity').value = '1';
    loadCart();
  } catch (err) {
    console.error('Add failed:', err);
    alert('Failed to add item.');
  }
}

// Update quantity
async function updateQty(productName, newQty) {
  const qty = parseInt(newQty);
  if (isNaN(qty) || qty < 0) return;

  try {
    await fetch(`${API_BASE}/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productName, quantity: qty })
    });
    loadCart();
  } catch (err) {
    console.error('Update failed:', err);
    alert('Failed to update quantity.');
  }
}

// Remove item
async function removeItem(productName) {
  if (!confirm(`Remove "${productName}"?`)) return;
  try {
    await fetch(`${API_BASE}/remove/${encodeURIComponent(productName)}`, { method: 'DELETE' });
    loadCart();
  } catch (err) {
    console.error('Remove failed:', err);
    alert('Failed to remove item.');
  }
}

// Apply discount
async function applyDiscount() {
  const discount = parseFloat(document.getElementById('discountInput').value);
  if (isNaN(discount) || discount < 0) {
    alert('Enter valid discount amount.');
    return;
  }

  try {
    await fetch(`${API_BASE}/discount`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ discount })
    });
    document.getElementById('discountInput').value = '';
    loadCart();
  } catch (err) {
    console.error('Discount failed:', err);
    alert('Failed to apply discount.');
  }
}

// Clear cart
async function clearCart() {
  if (!confirm('Clear entire cart?')) return;
  try {
    await fetch(`${API_BASE}/clear`, { method: 'POST' });
    loadCart();
    hideBill();
  } catch (err) {
    console.error('Clear failed:', err);
    alert('Failed to clear cart.');
  }
}

// Generate and show bill
async function generateBill() {
  try {
    const res = await fetch(`${API_BASE}/bill`, { method: 'POST' });
    const bill = await res.json();

    const billHtml = `
          <div class="alert alert-success">
            <h5>🧾 Bill #${bill.invoiceNumber}</h5>
            <p><small>${new Date(bill.issueDate).toLocaleString()}</small></p>
            <hr/>
            <table class="table table-sm">
              <thead>
                <tr><th>Item</th><th>Qty</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                ${bill.items.map(i =>
      `<tr><td>${i.productName}</td><td>${i.quantity}</td><td>$${fmt(i.subTotal)}</td></tr>`
    ).join('')}
              </tbody>
            </table>
            <hr/>
            <strong>Total: $${fmt(bill.summary.total)}</strong>
          </div>
          <button class="btn btn-outline-primary w-100" onclick="clearCart()">Start New Order</button>
        `;
    document.getElementById('billOutput').innerHTML = billHtml;
    document.getElementById('billOutput').style.display = 'block';
  } catch (err) {
    console.error('Bill failed:', err);
    alert((await err.text?.() || 'Failed to generate bill. Cart may be empty.'));
  }
}

function hideBill() {
  document.getElementById('billOutput').style.display = 'none';
}

loadCart();