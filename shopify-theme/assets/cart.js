/**
 * DropPro Theme - Cart JavaScript
 * Complete cart functionality with animations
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
          e.preventDefault();
          this.handleRemove(e);
        }
        if (e.target.matches('.cart-upsell-add')) {
          this.handleUpsellAdd(e);
        }
      });

      // Cart note
      const noteTextarea = this.querySelector('#cart-note');
      if (noteTextarea) {
        noteTextarea.addEventListener('change', (e) => {
          if (window.DropPro && window.DropPro.cart) {
            window.DropPro.cart.updateNote(e.target.value);
          }
        });
      }

      // Listen for cart updates
      document.addEventListener('cart:updated', () => this.refresh());
    }

    open() {
      this.classList.add('is-open');
      if (this.overlay) this.overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      this.setAttribute('aria-hidden', 'false');
      
      // Focus trap
      const firstFocusable = this.querySelector('button, [href], input, select, textarea');
      if (firstFocusable) firstFocusable.focus();
    }

    close() {
      this.classList.remove('is-open');
      if (this.overlay) this.overlay.classList.remove('is-open');
      document.body.style.overflow = '';
      this.setAttribute('aria-hidden', 'true');
    }

    async handleQuantityChange(e) {
      const btn = e.target.closest('button');
      const item = btn.closest('.cart-item');
      const line = parseInt(item.dataset.line);
      const qtyDisplay = item.querySelector('.cart-item-qty');
      const currentQty = parseInt(qtyDisplay.textContent);
      const action = btn.dataset.action;
      
      let newQty = action === 'increase' ? currentQty + 1 : currentQty - 1;
      newQty = Math.max(0, newQty);

      // Optimistic update with animation
      qtyDisplay.style.transform = 'scale(1.2)';
      qtyDisplay.textContent = newQty;
      setTimeout(() => {
        qtyDisplay.style.transform = 'scale(1)';
      }, 200);

      if (newQty === 0) {
        item.style.opacity = '0.5';
        item.style.transform = 'translateX(20px)';
      }

      this.setLoading(true);
      
      try {
        if (window.DropPro && window.DropPro.cart) {
          await window.DropPro.cart.change(line, newQty);
        }
      } catch (error) {
        console.error('Error updating cart:', error);
        // Revert on error
        qtyDisplay.textContent = currentQty;
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      } finally {
        this.setLoading(false);
      }
    }

    async handleRemove(e) {
      const btn = e.target;
      const item = btn.closest('.cart-item');
      const line = parseInt(item.dataset.line);
      
      // Animate removal
      item.style.opacity = '0';
      item.style.transform = 'translateX(50px)';
      item.style.transition = 'all 0.3s ease';
      
      try {
        if (window.DropPro && window.DropPro.cart) {
          await window.DropPro.cart.remove(line);
        }
      } catch (error) {
        console.error('Error removing item:', error);
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }
    }

    async handleUpsellAdd(e) {
      const btn = e.target;
      const variantId = btn.dataset.variantId;
      
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-small"></span>';
      
      try {
        if (window.DropPro && window.DropPro.cart) {
          await window.DropPro.cart.add([{ id: parseInt(variantId), quantity: 1 }]);
        }
        btn.textContent = '✓ Added!';
        btn.classList.add('btn-success');
        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove('btn-success');
          btn.disabled = false;
        }, 2000);
      } catch (error) {
        console.error('Error adding upsell:', error);
        btn.textContent = 'Error';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.disabled = false;
        }, 2000);
      }
    }

    async refresh() {
      try {
        const response = await fetch('/?section_id=cart-drawer');
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newItems = doc.querySelector('.cart-drawer-items');
        const currentItems = this.querySelector('.cart-drawer-items');
        
        if (newItems && currentItems) {
          currentItems.innerHTML = newItems.innerHTML;
        }

        const newFooter = doc.querySelector('.cart-drawer-footer');
        const currentFooter = this.querySelector('.cart-drawer-footer');
        if (newFooter && currentFooter) {
          currentFooter.innerHTML = newFooter.innerHTML;
        }
        
        // Update cart counts with animation
        if (window.DropPro && window.DropPro.cart) {
          const cart = await window.DropPro.cart.get();
          document.querySelectorAll('.cart-count').forEach(el => {
            const oldCount = parseInt(el.textContent) || 0;
            const newCount = cart.item_count;
            
            if (oldCount !== newCount) {
              el.classList.add('badge-pulse');
              setTimeout(() => el.classList.remove('badge-pulse'), 600);
            }
            
            el.textContent = newCount;
            el.style.display = newCount > 0 ? 'flex' : 'none';
          });

          // Update free shipping bar
          if (window.DropPro.updateFreeShippingBar) {
            window.DropPro.updateFreeShippingBar(cart.total_price);
          }
        }
      } catch (error) {
        console.log('Section rendering not available:', error);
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
    if (window.DropPro && window.DropPro.cart) {
      window.DropPro.cart.get().then(cart => {
        document.querySelectorAll('.cart-count').forEach(el => {
          el.textContent = cart.item_count;
          el.style.display = cart.item_count > 0 ? 'flex' : 'none';
        });
      });
    }
  });

  // Listen for cart:item-added to open drawer immediately
  document.addEventListener('cart:item-added', function(e) {
    // Force refresh cart drawer content
    var drawer = document.querySelector('cart-drawer');
    if (drawer && drawer.refresh) {
      drawer.refresh();
    }
    
    // Update all cart counts immediately
    if (window.DropPro && window.DropPro.cart) {
      window.DropPro.cart.get().then(function(cart) {
        document.querySelectorAll('.cart-count').forEach(function(el) {
          el.textContent = cart.item_count;
          el.style.display = cart.item_count > 0 ? 'flex' : 'none';
          el.classList.add('badge-pulse');
          setTimeout(function() { el.classList.remove('badge-pulse'); }, 600);
        });
      });
    }
    
    // Open cart drawer automatically
    if (drawer) {
      drawer.open();
    }
  });

})();