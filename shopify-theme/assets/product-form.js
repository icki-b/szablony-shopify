/**
 * DropPro Theme - Product Form JavaScript
 * Handles product variant selection, add to cart, and dynamic updates
 */

(function() {
  'use strict';

  // Product Form Component
  class ProductForm extends HTMLElement {
    constructor() {
      super();
      this.form = this.querySelector('form');
      this.productData = JSON.parse(this.querySelector('[data-product-json]')?.textContent || '{}');
      this.variantSelector = this.querySelector('variant-selector');
      this.addButton = this.querySelector('.add-to-cart-btn');
      this.buyButton = this.querySelector('.buy-now-btn');
      
      this.bindEvents();
    }

    bindEvents() {
      // Form submission
      this.form?.addEventListener('submit', (e) => this.handleSubmit(e));
      
      // Buy now button
      this.buyButton?.addEventListener('click', (e) => this.handleBuyNow(e));
      
      // Variant change
      this.addEventListener('variant:changed', (e) => this.handleVariantChange(e));
    }

    async handleSubmit(e) {
      e.preventDefault();
      
      if (this.addButton.disabled) return;
      
      const formData = new FormData(this.form);
      const variantId = formData.get('id');
      const quantity = parseInt(formData.get('quantity')) || 1;
      
      this.setLoading(true);
      
      try {
        await DropPro.cart.add([{ id: variantId, quantity: quantity }]);
        
        // Show success state
        const originalText = this.addButton.textContent;
        this.addButton.textContent = 'Added to Cart!';
        this.addButton.classList.add('btn-success');
        
        // Open cart drawer if enabled
        if (window.theme.cartType === 'drawer') {
          document.dispatchEvent(new CustomEvent('product:added'));
        }
        
        setTimeout(() => {
          this.addButton.textContent = originalText;
          this.addButton.classList.remove('btn-success');
        }, 2000);
        
      } catch (error) {
        console.error('Error adding to cart:', error);
        this.addButton.textContent = 'Error - Try Again';
        
        setTimeout(() => {
          this.addButton.textContent = 'Add to Cart';
        }, 2000);
      } finally {
        this.setLoading(false);
      }
    }

    handleBuyNow(e) {
      e.preventDefault();
      const variantId = this.form.querySelector('[name="id"]').value;
      const quantity = parseInt(this.form.querySelector('[name="quantity"]')?.value) || 1;
      
      // Redirect to checkout
      window.location.href = `/cart/${variantId}:${quantity}`;
    }

    handleVariantChange(e) {
      const variant = e.detail.variant;
      
      // Update price
      this.updatePrice(variant);
      
      // Update add button
      this.updateAddButton(variant);
      
      // Update variant input
      this.form.querySelector('[name="id"]').value = variant?.id || '';
      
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
      
      if (currentPrice) {
        currentPrice.textContent = DropPro.utils.formatMoney(variant.price);
        currentPrice.classList.toggle('is-sale', variant.compare_at_price > variant.price);
      }
      
      if (comparePrice) {
        if (variant.compare_at_price > variant.price) {
          comparePrice.textContent = DropPro.utils.formatMoney(variant.compare_at_price);
          comparePrice.style.display = '';
        } else {
          comparePrice.style.display = 'none';
        }
      }
      
      if (savePrice) {
        if (variant.compare_at_price > variant.price) {
          const savings = Math.round((1 - variant.price / variant.compare_at_price) * 100);
          savePrice.textContent = `Save ${savings}%`;
          savePrice.style.display = '';
        } else {
          savePrice.style.display = 'none';
        }
      }
    }

    updateAddButton(variant) {
      if (!variant) {
        this.addButton.disabled = true;
        this.addButton.textContent = 'Unavailable';
      } else if (!variant.available) {
        this.addButton.disabled = true;
        this.addButton.textContent = 'Sold Out';
      } else {
        this.addButton.disabled = false;
        this.addButton.textContent = 'Add to Cart';
      }
    }

    updateURL(variant) {
      if (!variant) return;
      
      const url = new URL(window.location);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url);
    }

    updateImages(variant) {
      if (!variant?.featured_image) return;
      
      const mainImage = document.querySelector('.product-gallery-main img');
      if (mainImage) {
        mainImage.src = variant.featured_image.src;
      }
      
      // Highlight matching thumbnail
      const thumbs = document.querySelectorAll('.product-gallery-thumb');
      thumbs.forEach(thumb => {
        const thumbSrc = thumb.dataset.src;
        thumb.classList.toggle('is-active', thumbSrc === variant.featured_image.src);
      });
    }

    setLoading(isLoading) {
      this.addButton.disabled = isLoading;
      if (isLoading) {
        this.addButton.dataset.originalText = this.addButton.textContent;
        this.addButton.innerHTML = '<span class="spinner"></span> Adding...';
      } else {
        this.addButton.textContent = this.addButton.dataset.originalText || 'Add to Cart';
      }
    }
  }

  // Variant Selector Component
  class VariantSelector extends HTMLElement {
    constructor() {
      super();
      this.productData = JSON.parse(this.closest('product-form')?.querySelector('[data-product-json]')?.textContent || '{}');
      this.options = this.querySelectorAll('.option-swatch, .option-select');
      
      this.bindEvents();
      this.updateSelectedLabels();
    }

    bindEvents() {
      this.options.forEach(option => {
        option.addEventListener('click', (e) => this.handleOptionClick(e));
        option.addEventListener('change', (e) => this.handleOptionChange(e));
      });
    }

    handleOptionClick(e) {
      const option = e.target;
      if (!option.classList.contains('option-swatch')) return;
      
      // Update selected state
      const group = option.closest('.product-option');
      group.querySelectorAll('.option-swatch').forEach(o => o.classList.remove('is-selected'));
      option.classList.add('is-selected');
      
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
        const selected = group.querySelector('.option-swatch.is-selected, .option-select');
        if (selected) {
          options.push(selected.dataset.value || selected.value);
        }
      });
      
      return options;
    }

    getVariantFromOptions(options) {
      return this.productData.variants?.find(variant => {
        return options.every((opt, index) => variant.options[index] === opt);
      });
    }

    updateSelectedLabels() {
      this.querySelectorAll('.product-option').forEach(group => {
        const label = group.querySelector('.product-option-selected');
        const selected = group.querySelector('.option-swatch.is-selected, .option-select');
        
        if (label && selected) {
          label.textContent = selected.dataset.value || selected.value;
        }
      });
    }

    updateOptionAvailability(selectedVariant) {
      // This could be expanded to show which options are available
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
      this.decreaseBtn?.addEventListener('click', () => this.decrease());
      this.increaseBtn?.addEventListener('click', () => this.increase());
      this.input?.addEventListener('change', () => this.validate());
    }

    decrease() {
      const min = parseInt(this.input.min) || 1;
      const current = parseInt(this.input.value) || 1;
      
      if (current > min) {
        this.input.value = current - 1;
        this.input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    increase() {
      const max = parseInt(this.input.max) || 9999;
      const current = parseInt(this.input.value) || 1;
      
      if (current < max) {
        this.input.value = current + 1;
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