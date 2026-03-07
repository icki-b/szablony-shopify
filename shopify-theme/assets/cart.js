/**
 * DropPro Theme - Cart JavaScript
 * Cart drawer with live client-side rendering (debounced, no flickering)
 */

(function() {
  'use strict';

  class CartDrawer extends HTMLElement {
    constructor() {
      super();
      this.drawer = this;
      this.overlay = document.querySelector('.cart-drawer-overlay');
      this._refreshTimer = null;
      this._lastCartData = null;
      this.bindEvents();
    }

    bindEvents() {
      var self = this;

      var closeBtn = this.querySelector('.cart-drawer-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function() { self.close(); });
      }

      if (this.overlay) {
        this.overlay.addEventListener('click', function() { self.close(); });
      }

      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && self.classList.contains('is-open')) {
          self.close();
        }
      });

      this.addEventListener('click', function(e) {
        if (e.target.matches('.cart-item-quantity button') || e.target.closest('.cart-item-quantity button')) {
          self.handleQuantityChange(e);
        }
        if (e.target.matches('.cart-item-remove') || e.target.closest('.cart-item-remove')) {
          e.preventDefault();
          self.handleRemove(e);
        }
      });

      // Single debounced listener for cart:item-added (opens drawer + refreshes)
      document.addEventListener('cart:item-added', function() {
        self.debouncedRefresh(true);
      });

      // Single debounced listener for cart:updated (refresh only, no open - for qty changes)
      document.addEventListener('cart:updated', function() {
        self.debouncedRefresh(false);
      });
    }

    /**
     * Debounced refresh - prevents multiple renders from rapid events.
     * Only the LAST call within 150ms window executes.
     */
    debouncedRefresh(shouldOpen) {
      var self = this;
      if (this._refreshTimer) clearTimeout(this._refreshTimer);

      // If any call wants to open, remember that
      if (shouldOpen) this._shouldOpen = true;

      this._refreshTimer = setTimeout(function() {
        var openAfter = self._shouldOpen || false;
        self._shouldOpen = false;
        self._refreshTimer = null;
        self.refreshFromAPI().then(function() {
          if (openAfter) self.open();
        });
      }, 100);
    }

    open() {
      this.classList.add('is-open');
      if (this.overlay) this.overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      this.setAttribute('aria-hidden', 'false');
    }

    close() {
      this.classList.remove('is-open');
      if (this.overlay) this.overlay.classList.remove('is-open');
      document.body.style.overflow = '';
      this.setAttribute('aria-hidden', 'true');
    }

    async handleQuantityChange(e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var item = btn.closest('.cart-item');
      if (!item) return;
      var line = parseInt(item.dataset.line);
      var qtyDisplay = item.querySelector('.cart-item-qty');
      var currentQty = parseInt(qtyDisplay.textContent);
      var action = btn.dataset.action;

      var newQty = action === 'increase' ? currentQty + 1 : currentQty - 1;
      newQty = Math.max(0, newQty);

      // Optimistic UI update
      qtyDisplay.textContent = newQty;
      if (newQty === 0) {
        item.style.opacity = '0.3';
        item.style.transition = 'opacity 0.3s ease';
      }

      try {
        if (window.DropPro && window.DropPro.cart) {
          await window.DropPro.cart.change(line, newQty);
        }
      } catch (error) {
        qtyDisplay.textContent = currentQty;
        item.style.opacity = '1';
      }
    }

    async handleRemove(e) {
      var btn = e.target.closest('.cart-item-remove') || e.target;
      var item = btn.closest('.cart-item');
      if (!item) return;
      var line = parseInt(item.dataset.line);

      item.style.opacity = '0';
      item.style.transform = 'translateX(50px)';
      item.style.transition = 'all 0.3s ease';

      try {
        if (window.DropPro && window.DropPro.cart) {
          await window.DropPro.cart.remove(line);
        }
      } catch (error) {
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }
    }

    async refreshFromAPI() {
      try {
        var cart = await fetch('/cart.js').then(function(r) { return r.json(); });

        // Skip render if cart data hasn't changed
        var cartKey = cart.item_count + '_' + cart.total_price + '_' + cart.items.map(function(i) { return i.variant_id + ':' + i.quantity; }).join(',');
        if (this._lastCartKey === cartKey) return;
        this._lastCartKey = cartKey;

        this.renderCart(cart);
      } catch (error) {
        console.error('Cart refresh error:', error);
      }
    }

    renderCart(cart) {
      var self = this;
      var itemsContainer = this.querySelector('.cart-drawer-items');
      var footerContainer = this.querySelector('.cart-drawer-footer');
      var freeShippingBar = this.querySelector('.free-shipping-bar');
      var formatMoney = window.DropPro ? window.DropPro.utils.formatMoney : function(c) { return (c / 100).toFixed(2) + ' zł'; };

      // Update all cart count badges
      document.querySelectorAll('.cart-count').forEach(function(el) {
        el.textContent = cart.item_count;
        el.style.display = cart.item_count > 0 ? 'flex' : 'none';
      });

      // Render items
      if (itemsContainer) {
        if (cart.item_count === 0) {
          itemsContainer.innerHTML = '<div class="cart-empty">' +
            '<svg class="cart-empty-icon" xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' +
            '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>' +
            '<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>' +
            '</svg>' +
            '<p>Twój koszyk jest pusty</p>' +
            '<a href="/collections/all" class="btn btn-primary">Kontynuuj zakupy</a>' +
            '</div>';
        } else {
          var itemsHTML = '';
          cart.items.forEach(function(item, index) {
            var imgSrc = item.image ? self.getSizedImageUrl(item.image, '160x') : '';
            var variantTitle = item.variant_title && item.variant_title !== 'Default Title' ? '<p class="cart-item-variant">' + self.escapeHTML(item.variant_title) + '</p>' : '';
            var priceHTML = '';
            if (item.original_price > item.final_price) {
              priceHTML = '<span class="price price-sale">' + formatMoney(item.final_price) + '</span>' +
                '<span class="price-compare">' + formatMoney(item.original_price) + '</span>';
            } else {
              priceHTML = '<span class="price">' + formatMoney(item.final_price) + '</span>';
            }

            itemsHTML += '<div class="cart-item" data-line="' + (index + 1) + '" data-variant-id="' + item.variant_id + '">' +
              '<div class="cart-item-image">' +
              '<a href="' + item.url + '">' +
              (imgSrc ? '<img src="' + imgSrc + '" alt="' + self.escapeHTML(item.title) + '" width="80" height="80" loading="lazy">' : '') +
              '</a></div>' +
              '<div class="cart-item-content">' +
              '<a href="' + item.url + '" class="cart-item-title">' + self.escapeHTML(item.product_title) + '</a>' +
              variantTitle +
              '<div class="cart-item-price">' + priceHTML + '</div>' +
              '<div class="cart-item-actions">' +
              '<div class="cart-item-quantity">' +
              '<button type="button" data-action="decrease" aria-label="Zmniejsz ilość">' +
              '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
              '</button>' +
              '<span class="cart-item-qty">' + item.quantity + '</span>' +
              '<button type="button" data-action="increase" aria-label="Zwiększ ilość">' +
              '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
              '</button></div>' +
              '<button type="button" class="cart-item-remove">Usuń</button>' +
              '</div></div></div>';
          });
          itemsContainer.innerHTML = itemsHTML;
        }
      }

      // Render footer
      if (cart.item_count > 0) {
        if (!footerContainer) {
          footerContainer = document.createElement('div');
          footerContainer.className = 'cart-drawer-footer';
          this.appendChild(footerContainer);
        }
        footerContainer.style.display = '';
        footerContainer.innerHTML =
          '<div class="cart-subtotal">' +
          '<span class="cart-subtotal-label">Suma</span>' +
          '<span class="cart-subtotal-value">' + formatMoney(cart.total_price) + '</span>' +
          '</div>' +
          '<p class="cart-taxes-note">Podatki i koszty dostawy obliczane przy realizacji zamówienia</p>' +
          '<a href="/checkout" class="btn btn-primary btn-large cart-checkout-btn">Przejdź do kasy</a>';
      } else {
        if (footerContainer) footerContainer.style.display = 'none';
      }

      // Update free shipping bar
      if (freeShippingBar && window.DropPro && window.DropPro.updateFreeShippingBar) {
        window.DropPro.updateFreeShippingBar(cart.total_price);
      }
    }

    getSizedImageUrl(src, size) {
      if (!src) return '';
      var match = src.match(/\.(jpg|jpeg|gif|png|bmp|bitmap|tiff|tif|webp)(\?v=\d+)?$/i);
      if (match) {
        var prefix = src.split(match[0]);
        return prefix[0] + '_' + size + '.' + match[1] + (match[2] || '');
      }
      return src;
    }

    escapeHTML(str) {
      if (!str) return '';
      var div = document.createElement('div');
      div.appendChild(document.createTextNode(str));
      return div.innerHTML;
    }
  }

  if (!customElements.get('cart-drawer')) {
    customElements.define('cart-drawer', CartDrawer);
  }

  // Cart Icon Click
  document.addEventListener('click', function(e) {
    if (e.target.closest('[data-cart-drawer-open]')) {
      e.preventDefault();
      var drawer = document.querySelector('cart-drawer');
      if (drawer) drawer.open();
    }
  });

})();
