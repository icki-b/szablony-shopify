/**
 * DropPro Theme - Cart JavaScript
 * Handles all cart functionality including drawer, upsells, and AJAX operations
 */

(function() {
  'use strict';

  // Cart Drawer Component
  class CartDrawer extends HTMLElement {
    constructor() {
      super();
      this.drawer = this;
      this.overlay = document.querySelector('.cart-drawer-overlay');
      this.bindEvents();
    }

    bindEvents() {
      // Close button
      const closeBtn = this.querySelector('.cart-drawer-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.close());
      }

      // Overlay click
      if (this.overlay) {
        this.overlay.addEventListener('click', () => this.close());
      }

      // Escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.classList.contains('is-open')) {
          this.close();
        }
      });

      // Quantity changes
      this.addEventListener('click', (e) => {
        if (e.target.matches('.cart-item-quantity button')) {
          this.handleQuantityChange(e);
        }
        if (e.target.matches('.cart-item-remove')) {
          this.handleRemove(e);
        }
        if (e.target.matches('.cart-upsell-add')) {
          this.handleUpsellAdd(e);
        }
      });

      // Listen for cart updates
      document.addEventListener('cart:updated', () => this.refresh());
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
      const btn = e.target;
      const item = btn.closest('.cart-item');
      const line = parseInt(item.dataset.line);
      const currentQty = parseInt(item.querySelector('.cart-item-qty').textContent);
      const action = btn.dataset.action;
      
      let newQty = action === 'increase' ? currentQty + 1 : currentQty - 1;
      newQty = Math.max(0, newQty);

      this.setLoading(true);
      
      try {
        await DropPro.cart.change(line, newQty);
      } catch (error) {
        console.error('Error updating cart:', error);
      } finally {
        this.setLoading(false);
      }
    }

    async handleRemove(e) {
      const item = e.target.closest('.cart-item');
      const line = parseInt(item.dataset.line);
      
      item.style.opacity = '0.5';
      
      try {
        await DropPro.cart.remove(line);
      } catch (error) {
        console.error('Error removing item:', error);
        item.style.opacity = '1';
      }
    }

    async handleUpsellAdd(e) {
      const btn = e.target;
      const variantId = btn.dataset.variantId;
      
      btn.disabled = true;
      btn.textContent = 'Adding...';
      
      try {
        await DropPro.cart.add([{ id: variantId, quantity: 1 }]);
        btn.textContent = 'Added!';
        setTimeout(() => {
          btn.textContent = 'Add';
          btn.disabled = false;
        }, 2000);
      } catch (error) {
        console.error('Error adding upsell:', error);
        btn.textContent = 'Error';
        btn.disabled = false;
      }
    }

    async refresh() {
      try {
        const response = await fetch('/?section_id=cart-drawer');
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newDrawer = doc.querySelector('cart-drawer');
        
        if (newDrawer) {
          this.innerHTML = newDrawer.innerHTML;
        }
        
        // Update cart counts
        const cart = await DropPro.cart.get();
        document.querySelectorAll('.cart-count').forEach(el => {
          el.textContent = cart.item_count;
          el.style.display = cart.item_count > 0 ? 'flex' : 'none';
        });
      } catch (error) {
        console.error('Error refreshing cart:', error);
      }
    }

    setLoading(isLoading) {
      this.classList.toggle('is-loading', isLoading);
    }
  }

  // Register custom element
  if (!customElements.get('cart-drawer')) {
    customElements.define('cart-drawer', CartDrawer);
  }

  // Cart Icon Click Handler
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cart-drawer-open]')) {
      e.preventDefault();
      const drawer = document.querySelector('cart-drawer');
      if (drawer) drawer.open();
    }
  });

  // Update cart count on page load
  document.addEventListener('DOMContentLoaded', () => {
    DropPro.cart.get().then(cart => {
      document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = cart.item_count;
        el.style.display = cart.item_count > 0 ? 'flex' : 'none';
      });
    });
  });

})();