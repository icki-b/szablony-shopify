/**
 * DropPro Theme - Product Form JavaScript
 * Complete product variant selection and add to cart with animations
 */

(function() {
  'use strict';

  // Product Form Component
  class ProductForm extends HTMLElement {
    constructor() {
      super();
      this.form = this.querySelector('form');
      this.productData = this.parseProductData();
      this.variantSelector = this.querySelector('variant-selector');
      this.addButton = this.querySelector('.add-to-cart-btn');
      this.buyButton = this.querySelector('.buy-now-btn');
      
      this.bindEvents();
    }

    parseProductData() {
      const jsonEl = this.querySelector('[data-product-json]');
      if (!jsonEl) return {};
      try {
        return JSON.parse(jsonEl.textContent);
      } catch (e) {
        console.error('Error parsing product JSON:', e);
        return {};
      }
    }

    bindEvents() {
      // Form submission
      if (this.form) {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
      }
      
      // Buy now button
      if (this.buyButton) {
        this.buyButton.addEventListener('click', (e) => this.handleBuyNow(e));
      }
      
      // Variant change
      this.addEventListener('variant:changed', (e) => this.handleVariantChange(e));
    }

    async handleSubmit(e) {
      e.preventDefault();
      
      if (!this.addButton || this.addButton.disabled) return;
      
      const formData = new FormData(this.form);
      const variantId = formData.get('id');
      const quantity = parseInt(formData.get('quantity')) || 1;
      
      if (!variantId) {
        console.error('No variant ID found');
        return;
      }

      this.setLoading(true);
      
      try {
        if (window.DropPro && window.DropPro.cart) {
          await window.DropPro.cart.add([{ id: parseInt(variantId), quantity: quantity }]);
        } else {
          // Fallback direct fetch
          const response = await fetch('/cart/add.js', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: [{ id: parseInt(variantId), quantity: quantity }] })
          });
          if (!response.ok) throw new Error('Add to cart failed');
          document.dispatchEvent(new CustomEvent('cart:updated'));
        }
        
        // Success animation
        const originalText = this.addButton.textContent;
        this.addButton.textContent = 'Dodano do koszyka!';
        this.addButton.classList.add('btn-success');
        
        // Animate button
        this.addButton.style.transform = 'scale(1.05)';
        setTimeout(() => {
          this.addButton.style.transform = 'scale(1)';
        }, 200);
        
        setTimeout(() => {
          this.addButton.textContent = originalText;
          this.addButton.classList.remove('btn-success');
        }, 2500);
        
      } catch (error) {
        console.error('Error adding to cart:', error);
        this.addButton.textContent = 'Błąd - spróbuj ponownie';
        this.addButton.classList.add('animate-shake');
        
        setTimeout(() => {
          this.addButton.textContent = 'Dodaj do koszyka';
          this.addButton.classList.remove('animate-shake');
        }, 2000);
      } finally {
        this.setLoading(false);
      }
    }

    handleBuyNow(e) {
      e.preventDefault();
      const variantInput = this.form.querySelector('[name="id"]');
      const quantityInput = this.form.querySelector('[name="quantity"]');
      
      const variantId = variantInput ? variantInput.value : null;
      const quantity = quantityInput ? parseInt(quantityInput.value) : 1;
      
      if (!variantId) {
        console.error('No variant ID for buy now');
        return;
      }
      
      // Redirect to checkout
      window.location.href = `/cart/${variantId}:${quantity}`;
    }

    handleVariantChange(e) {
      const variant = e.detail.variant;
      
      // Update price with animation
      this.updatePrice(variant);
      
      // Update add button
      this.updateAddButton(variant);
      
      // Update variant input
      const idInput = this.form.querySelector('[name="id"]');
      if (idInput) {
        idInput.value = variant ? variant.id : '';
      }
      
      // Update URL
      this.updateURL(variant);
      
      // Update images
      this.updateImages(variant);
    }

    updatePrice(variant) {
      const priceContainer = document.querySelector('.product-price');
      if (!priceContainer || !variant) return;
      
      const currentPrice = priceContainer.querySelector('.product-price-current');
      const comparePrice = priceContainer.querySelector('.product-price-compare');
      const savePrice = priceContainer.querySelector('.product-price-save');
      
      // Animate price change
      priceContainer.style.opacity = '0';
      priceContainer.style.transform = 'translateY(-10px)';
      
      setTimeout(() => {
        if (currentPrice && window.DropPro) {
          currentPrice.textContent = window.DropPro.utils.formatMoney(variant.price);
          currentPrice.classList.toggle('is-sale', variant.compare_at_price > variant.price);
        }
        
        if (comparePrice) {
          if (variant.compare_at_price > variant.price) {
            comparePrice.textContent = window.DropPro.utils.formatMoney(variant.compare_at_price);
            comparePrice.style.display = '';
          } else {
            comparePrice.style.display = 'none';
          }
        }
        
        if (savePrice) {
          if (variant.compare_at_price > variant.price) {
            const savings = Math.round((1 - variant.price / variant.compare_at_price) * 100);
            savePrice.textContent = `Oszczędź ${savings}%`;
            savePrice.style.display = '';
          } else {
            savePrice.style.display = 'none';
          }
        }
        
        priceContainer.style.opacity = '1';
        priceContainer.style.transform = 'translateY(0)';
      }, 150);
    }

    updateAddButton(variant) {
      if (!this.addButton) return;
      
      if (!variant) {
        this.addButton.disabled = true;
        this.addButton.textContent = 'Niedostępne';
      } else if (!variant.available) {
        this.addButton.disabled = true;
        this.addButton.textContent = 'Wyprzedane';
      } else {
        this.addButton.disabled = false;
        this.addButton.textContent = 'Dodaj do koszyka';
      }
    }

    updateURL(variant) {
      if (!variant || !window.history) return;
      
      const url = new URL(window.location);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
    }

    updateImages(variant) {
      if (!variant || !variant.featured_image) return;
      
      const mainImage = document.querySelector('.product-gallery-main img');
      if (mainImage) {
        mainImage.style.opacity = '0';
        mainImage.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
          mainImage.src = variant.featured_image.src;
          mainImage.style.opacity = '1';
          mainImage.style.transform = 'scale(1)';
        }, 200);
      }
      
      // Highlight matching thumbnail
      const thumbs = document.querySelectorAll('.product-gallery-thumb');
      thumbs.forEach(thumb => {
        const thumbSrc = thumb.dataset.src;
        thumb.classList.toggle('is-active', thumbSrc === variant.featured_image.src);
      });
    }

    setLoading(isLoading) {
      if (!this.addButton) return;
      
      this.addButton.disabled = isLoading;
      if (isLoading) {
        this.addButton.dataset.originalText = this.addButton.textContent;
        this.addButton.innerHTML = '<span class="spinner"></span> Dodawanie...';
      } else {
        this.addButton.textContent = this.addButton.dataset.originalText || 'Dodaj do koszyka';
      }
    }
  }

  // Variant Selector Component
  class VariantSelector extends HTMLElement {
    constructor() {
      super();
      this.productForm = this.closest('product-form');
      this.productData = this.productForm ? this.productForm.productData : {};
      this.options = this.querySelectorAll('.option-swatch, .option-select');
      
      this.bindEvents();
      this.updateSelectedLabels();
    }

    bindEvents() {
      this.options.forEach(option => {
        if (option.classList.contains('option-swatch')) {
          option.addEventListener('click', (e) => this.handleOptionClick(e));
        } else {
          option.addEventListener('change', (e) => this.handleOptionChange(e));
        }
      });
    }

    handleOptionClick(e) {
      const option = e.target.closest('.option-swatch');
      if (!option || option.classList.contains('is-soldout')) return;
      
      // Update selected state with animation
      const group = option.closest('.product-option');
      group.querySelectorAll('.option-swatch').forEach(o => {
        o.classList.remove('is-selected');
        o.style.transform = 'scale(1)';
      });
      
      option.classList.add('is-selected');
      option.style.transform = 'scale(1.1)';
      setTimeout(() => {
        option.style.transform = 'scale(1)';
      }, 150);
      
      this.updateVariant();
      this.updateSelectedLabels();
    }

    handleOptionChange(e) {
      this.updateVariant();
      this.updateSelectedLabels();
    }

    updateVariant() {
      const selectedOptions = this.getSelectedOptions();
      const variant = this.getVariantFromOptions(selectedOptions);
      
      this.dispatchEvent(new CustomEvent('variant:changed', {
        bubbles: true,
        detail: { variant, options: selectedOptions }
      }));
      
      this.updateOptionAvailability(variant);
    }

    getSelectedOptions() {
      const options = [];
      
      this.querySelectorAll('.product-option').forEach(group => {
        const selected = group.querySelector('.option-swatch.is-selected');
        const selectEl = group.querySelector('.option-select');
        
        if (selected) {
          options.push(selected.dataset.value);
        } else if (selectEl) {
          options.push(selectEl.value);
        }
      });
      
      return options;
    }

    getVariantFromOptions(options) {
      if (!this.productData || !this.productData.variants) return null;
      
      return this.productData.variants.find(variant => {
        return options.every((opt, index) => variant.options[index] === opt);
      });
    }

    updateSelectedLabels() {
      this.querySelectorAll('.product-option').forEach(group => {
        const label = group.querySelector('.product-option-selected');
        const selected = group.querySelector('.option-swatch.is-selected');
        const selectEl = group.querySelector('.option-select');
        
        if (label) {
          if (selected) {
            label.textContent = selected.dataset.value;
          } else if (selectEl) {
            label.textContent = selectEl.value;
          }
        }
      });
    }

    updateOptionAvailability(selectedVariant) {
      // Mark unavailable options
      if (!this.productData || !this.productData.variants) return;
      
      // This can be expanded to show which options are available
      // based on the current selection
    }
  }

  // Quantity Input Component
  class QuantityInput extends HTMLElement {
    constructor() {
      super();
      this.input = this.querySelector('input');
      this.decreaseBtn = this.querySelector('[data-action="decrease"]');
      this.increaseBtn = this.querySelector('[data-action="increase"]');
      
      this.bindEvents();
    }

    bindEvents() {
      if (this.decreaseBtn) {
        this.decreaseBtn.addEventListener('click', () => this.decrease());
      }
      if (this.increaseBtn) {
        this.increaseBtn.addEventListener('click', () => this.increase());
      }
      if (this.input) {
        this.input.addEventListener('change', () => this.validate());
        this.input.addEventListener('blur', () => this.validate());
      }
    }

    decrease() {
      const min = parseInt(this.input.min) || 1;
      const current = parseInt(this.input.value) || 1;
      
      if (current > min) {
        this.input.value = current - 1;
        this.animateChange();
        this.input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    increase() {
      const max = parseInt(this.input.max) || 9999;
      const current = parseInt(this.input.value) || 1;
      
      if (current < max) {
        this.input.value = current + 1;
        this.animateChange();
        this.input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    validate() {
      const min = parseInt(this.input.min) || 1;
      const max = parseInt(this.input.max) || 9999;
      let value = parseInt(this.input.value) || min;
      
      value = Math.max(min, Math.min(max, value));
      this.input.value = value;
    }

    animateChange() {
      this.input.classList.add('quantity-changed');
      setTimeout(() => {
        this.input.classList.remove('quantity-changed');
      }, 200);
    }
  }

  // Register custom elements
  if (!customElements.get('product-form')) {
    customElements.define('product-form', ProductForm);
  }
  
  if (!customElements.get('variant-selector')) {
    customElements.define('variant-selector', VariantSelector);
  }
  
  if (!customElements.get('quantity-input')) {
    customElements.define('quantity-input', QuantityInput);
  }

})();