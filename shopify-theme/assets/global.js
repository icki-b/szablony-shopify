/**
 * DropPro Theme - Global JavaScript
 * Complete functionality for Shopify dropshipping theme
 */

(function() {
  'use strict';

  // Theme namespace
  window.DropPro = window.DropPro || {};

  /**
   * Utility Functions
   */
  DropPro.utils = {
    // Format money according to shop settings
    formatMoney: function(cents, format) {
      if (typeof cents === 'string') {
        cents = cents.replace('.', '');
      }
      var value = '';
      var placeholderRegex = /\{\{\s*(\w+)\s*\}\}/;
      var formatString = format || (window.theme && window.theme.moneyFormat) || '${{amount}}';

      function defaultOption(opt, def) {
        return typeof opt === 'undefined' ? def : opt;
      }

      function formatWithDelimiters(number, precision, thousands, decimal) {
        precision = defaultOption(precision, 2);
        thousands = defaultOption(thousands, ',');
        decimal = defaultOption(decimal, '.');

        if (isNaN(number) || number == null) {
          return 0;
        }

        number = (number / 100.0).toFixed(precision);
        var parts = number.split('.');
        var dollarsAmount = parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1' + thousands);
        var centsAmount = parts[1] ? decimal + parts[1] : '';

        return dollarsAmount + centsAmount;
      }

      var match = formatString.match(placeholderRegex);
      if (!match) return formatString;

      switch (match[1]) {
        case 'amount':
          value = formatWithDelimiters(cents, 2);
          break;
        case 'amount_no_decimals':
          value = formatWithDelimiters(cents, 0);
          break;
        case 'amount_with_comma_separator':
          value = formatWithDelimiters(cents, 2, '.', ',');
          break;
        case 'amount_no_decimals_with_comma_separator':
          value = formatWithDelimiters(cents, 0, '.', ',');
          break;
        default:
          value = formatWithDelimiters(cents, 2);
      }

      return formatString.replace(placeholderRegex, value);
    },

    // Debounce function
    debounce: function(func, wait, immediate) {
      var timeout;
      return function() {
        var context = this, args = arguments;
        var later = function() {
          timeout = null;
          if (!immediate) func.apply(context, args);
        };
        var callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(context, args);
      };
    },

    // Throttle function
    throttle: function(func, limit) {
      var inThrottle;
      return function() {
        var args = arguments;
        var context = this;
        if (!inThrottle) {
          func.apply(context, args);
          inThrottle = true;
          setTimeout(function() { inThrottle = false; }, limit);
        }
      };
    },

    // Get URL parameters
    getUrlParam: function(param) {
      var urlParams = new URLSearchParams(window.location.search);
      return urlParams.get(param);
    },

    // Serialize form data
    serializeForm: function(form) {
      var formData = new FormData(form);
      var obj = {};
      formData.forEach(function(value, key) {
        obj[key] = value;
      });
      return obj;
    },

    // Animate element
    animate: function(element, animation, duration) {
      duration = duration || 500;
      element.style.animation = animation + ' ' + duration + 'ms ease forwards';
      setTimeout(function() {
        element.style.animation = '';
      }, duration);
    },

    // Show notification
    showNotification: function(message, type) {
      type = type || 'success';
      var notification = document.createElement('div');
      notification.className = 'notification notification-' + type + ' animate-slideInRight';
      notification.innerHTML = '<span>' + message + '</span><button class="notification-close">&times;</button>';
      document.body.appendChild(notification);

      notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.classList.add('animate-fadeOut');
        setTimeout(function() { notification.remove(); }, 300);
      });

      setTimeout(function() {
        notification.classList.add('animate-fadeOut');
        setTimeout(function() { notification.remove(); }, 300);
      }, 4000);
    }
  };

  /**
   * Cart Functions
   */
  DropPro.cart = {
    // Get cart
    get: function() {
      return fetch((window.theme && window.theme.routes && window.theme.routes.cart_url || '/cart') + '.js', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }).then(function(response) {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      }).catch(function(error) {
        console.error('Error fetching cart:', error);
        return { items: [], item_count: 0, total_price: 0 };
      });
    },

    // Add to cart
    add: function(items) {
      return fetch((window.theme && window.theme.routes && window.theme.routes.cart_add_url || '/cart/add') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items })
      }).then(function(response) {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      }).then(function(data) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        document.dispatchEvent(new CustomEvent('cart:item-added', { detail: data }));
        DropPro.utils.showNotification('Dodano do koszyka!', 'success');
        return data;
      }).catch(function(error) {
        console.error('Error adding to cart:', error);
        DropPro.utils.showNotification('Błąd dodawania do koszyka', 'error');
        throw error;
      });
    },

    // Update cart
    update: function(updates) {
      return fetch((window.theme && window.theme.routes && window.theme.routes.cart_update_url || '/cart/update') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: updates })
      }).then(function(response) {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      }).then(function(data) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        return data;
      }).catch(function(error) {
        console.error('Error updating cart:', error);
        throw error;
      });
    },

    // Change cart item
    change: function(line, quantity) {
      return fetch((window.theme && window.theme.routes && window.theme.routes.cart_change_url || '/cart/change') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ line: line, quantity: quantity })
      }).then(function(response) {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      }).then(function(data) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        return data;
      }).catch(function(error) {
        console.error('Error changing cart:', error);
        throw error;
      });
    },

    // Remove from cart
    remove: function(line) {
      return this.change(line, 0);
    },

    // Update note
    updateNote: function(note) {
      return fetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: note })
      }).then(function(response) {
        return response.json();
      });
    }
  };

  /**
   * Product Functions
   */
  DropPro.product = {
    // Get product JSON
    get: function(handle) {
      return fetch('/products/' + handle + '.js', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }).then(function(response) {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      }).catch(function(error) {
        console.error('Error fetching product:', error);
        throw error;
      });
    },

    // Get variant by options
    getVariantFromOptions: function(product, options) {
      if (!product || !product.variants) return null;
      var variant = null;
      product.variants.forEach(function(v) {
        var match = true;
        options.forEach(function(opt, index) {
          if (v.options[index] !== opt) {
            match = false;
          }
        });
        if (match) {
          variant = v;
        }
      });
      return variant;
    }
  };

  /**
   * Initialize on DOM Ready
   */
  document.addEventListener('DOMContentLoaded', function() {
    DropPro.initStickyHeader();
    DropPro.initMobileMenu();
    DropPro.initScrollAnimations();
    DropPro.initQuantitySelectors();
    DropPro.initCartDrawer();
    DropPro.initAccordions();
    DropPro.initSalesPopup();
    DropPro.initExitIntent();
    DropPro.initCountdown();
    DropPro.initProductGallery();
    DropPro.initVisitorCounter();
    DropPro.initQuickAdd();
    DropPro.initQuickAddCards();
    DropPro.initSmoothScroll();
    DropPro.initLazyLoad();
    DropPro.initParallax();
    DropPro.initButtonRipple();
    DropPro.initImageHoverEffects();
    DropPro.initFormValidation();
    DropPro.initTooltips();
    DropPro.initAnnouncementBar();
    DropPro.initLoadingStates();
    DropPro.initAllButtons();
  });

  /**
   * Initialize Quick Add for Product Cards
   */
  DropPro.initQuickAddCards = function() {
    document.addEventListener('click', function(e) {
      var quickAddBtn = e.target.closest('[data-add-to-cart-quick]');
      if (!quickAddBtn) return;
      
      e.preventDefault();
      
      var variantId = quickAddBtn.dataset.variantId;
      if (!variantId) return;
      
      // Show loading state
      var originalContent = quickAddBtn.innerHTML;
      quickAddBtn.disabled = true;
      quickAddBtn.innerHTML = '<svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Dodawanie...';
      quickAddBtn.style.cssText = 'pointer-events: none;';
      
      // Add to cart
      DropPro.cart.add([{ id: parseInt(variantId), quantity: 1 }]).then(function() {
        quickAddBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Dodano!';
        quickAddBtn.style.background = 'var(--color-success)';
        
        // Show notification
        DropPro.utils.showNotification('Produkt dodany do koszyka!', 'success');
        
        // Open cart drawer
        document.dispatchEvent(new CustomEvent('cart:item-added'));
        
        // Reset button after delay
        setTimeout(function() {
          quickAddBtn.innerHTML = originalContent;
          quickAddBtn.disabled = false;
          quickAddBtn.style.cssText = '';
        }, 2000);
      }).catch(function(error) {
        quickAddBtn.innerHTML = 'Błąd - spróbuj ponownie';
        quickAddBtn.style.background = 'var(--color-sale)';
        
        setTimeout(function() {
          quickAddBtn.innerHTML = originalContent;
          quickAddBtn.disabled = false;
          quickAddBtn.style.cssText = '';
        }, 2000);
      });
    });
  };

  /**
   * Initialize All Interactive Buttons
   */
  DropPro.initAllButtons = function() {
    // Ensure all links with href work properly
    document.querySelectorAll('a[href]').forEach(function(link) {
      if (!link.getAttribute('href') || link.getAttribute('href') === '#' || link.getAttribute('href') === '') {
        // If no valid href, try to find a fallback
        var productCard = link.closest('.product-card');
        if (productCard) {
          var productId = productCard.dataset.productId;
          if (productId) {
            // This would need the product handle, which we don't have here
            // So we'll just prevent the broken click
            link.addEventListener('click', function(e) {
              if (this.getAttribute('href') === '#' || this.getAttribute('href') === '') {
                e.preventDefault();
                console.warn('Button has no valid link configured');
              }
            });
          }
        }
      }
    });
    
    // Make sure buttons with data attributes work
    document.querySelectorAll('button[type="button"]').forEach(function(btn) {
      // Ensure button is not disabled without reason
      if (btn.disabled && !btn.dataset.disabled) {
        // Check if it should be enabled
      }
    });
  };

  /**
   * Button Ripple Effect
   */
  DropPro.initButtonRipple = function() {
    document.addEventListener('click', function(e) {
      var btn = e.target.closest('.btn, .btn-primary, .btn-secondary, .add-to-cart-btn');
      if (!btn) return;
      
      var ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      
      var rect = btn.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      
      ripple.style.cssText = 'position:absolute;border-radius:50%;background:rgba(255,255,255,0.4);transform:scale(0);animation:rippleEffect 0.6s ease-out;pointer-events:none;left:' + x + 'px;top:' + y + 'px;width:200px;height:200px;margin-left:-100px;margin-top:-100px;';
      
      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);
      
      setTimeout(function() { ripple.remove(); }, 600);
    });
  };

  /**
   * Enhanced Image Hover Effects
   */
  DropPro.initImageHoverEffects = function() {
    var productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(function(card) {
      var images = card.querySelectorAll('.card-image img');
      var hoverImage = card.querySelector('.product-card-image-hover');
      
      if (hoverImage) {
        card.addEventListener('mouseenter', function() {
          hoverImage.style.opacity = '1';
          hoverImage.style.transform = 'scale(1.05)';
        });
        
        card.addEventListener('mouseleave', function() {
          hoverImage.style.opacity = '0';
          hoverImage.style.transform = 'scale(1)';
        });
      }
    });
  };

  /**
   * Form Validation with Visual Feedback
   */
  DropPro.initFormValidation = function() {
    var forms = document.querySelectorAll('form[data-validate]');
    
    forms.forEach(function(form) {
      var inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
      
      inputs.forEach(function(input) {
        input.addEventListener('blur', function() {
          validateField(this);
        });
        
        input.addEventListener('input', function() {
          if (this.classList.contains('is-invalid')) {
            validateField(this);
          }
        });
      });
      
      form.addEventListener('submit', function(e) {
        var isValid = true;
        inputs.forEach(function(input) {
          if (!validateField(input)) {
            isValid = false;
          }
        });
        
        if (!isValid) {
          e.preventDefault();
          var firstInvalid = form.querySelector('.is-invalid');
          if (firstInvalid) {
            firstInvalid.focus();
            firstInvalid.classList.add('animate-shake');
            setTimeout(function() { firstInvalid.classList.remove('animate-shake'); }, 600);
          }
        }
      });
    });
    
    function validateField(field) {
      var isValid = field.checkValidity();
      field.classList.toggle('is-valid', isValid && field.value);
      field.classList.toggle('is-invalid', !isValid);
      
      var errorMsg = field.parentNode.querySelector('.field-error');
      if (!isValid && !errorMsg) {
        errorMsg = document.createElement('span');
        errorMsg.className = 'field-error animate-fadeInDown';
        errorMsg.textContent = field.validationMessage || 'This field is required';
        field.parentNode.appendChild(errorMsg);
      } else if (isValid && errorMsg) {
        errorMsg.remove();
      }
      
      return isValid;
    }
  };

  /**
   * Tooltips
   */
  DropPro.initTooltips = function() {
    var tooltipTriggers = document.querySelectorAll('[data-tooltip]');
    
    tooltipTriggers.forEach(function(trigger) {
      var tooltip = null;
      
      trigger.addEventListener('mouseenter', function() {
        var text = this.dataset.tooltip;
        tooltip = document.createElement('div');
        tooltip.className = 'tooltip animate-fadeIn';
        tooltip.textContent = text;
        
        document.body.appendChild(tooltip);
        
        var rect = trigger.getBoundingClientRect();
        tooltip.style.cssText = 'position:fixed;background:#1f2937;color:#fff;padding:0.5rem 0.75rem;border-radius:6px;font-size:0.8125rem;z-index:9999;pointer-events:none;white-space:nowrap;';
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
      });
      
      trigger.addEventListener('mouseleave', function() {
        if (tooltip) {
          tooltip.remove();
          tooltip = null;
        }
      });
    });
  };

  /**
   * Announcement Bar Dismiss & Auto-rotate
   */
  DropPro.initAnnouncementBar = function() {
    var bar = document.querySelector('.announcement-bar');
    if (!bar) return;
    
    // Dismiss functionality
    var dismissBtn = bar.querySelector('.announcement-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', function() {
        bar.style.transform = 'translateY(-100%)';
        bar.style.opacity = '0';
        setTimeout(function() {
          bar.style.display = 'none';
          document.body.style.setProperty('--announcement-height', '0px');
        }, 300);
        sessionStorage.setItem('announcementDismissed', 'true');
      });
    }
    
    // Check if previously dismissed
    if (sessionStorage.getItem('announcementDismissed')) {
      bar.style.display = 'none';
      return;
    }
    
    // Auto-rotate messages
    var messages = bar.querySelectorAll('.announcement-message');
    if (messages.length > 1) {
      var currentIndex = 0;
      
      setInterval(function() {
        messages[currentIndex].style.opacity = '0';
        messages[currentIndex].style.transform = 'translateY(-100%)';
        
        currentIndex = (currentIndex + 1) % messages.length;
        
        messages[currentIndex].style.display = 'block';
        setTimeout(function() {
          messages[currentIndex].style.opacity = '1';
          messages[currentIndex].style.transform = 'translateY(0)';
        }, 50);
      }, 5000);
    }
  };

  /**
   * Loading States for Async Operations
   */
  DropPro.initLoadingStates = function() {
    // Add loading overlay helper
    DropPro.showLoading = function(element) {
      if (!element) return;
      element.classList.add('is-loading');
      var loader = document.createElement('div');
      loader.className = 'loading-overlay';
      loader.innerHTML = '<div class="loading-spinner"></div>';
      element.appendChild(loader);
    };
    
    DropPro.hideLoading = function(element) {
      if (!element) return;
      element.classList.remove('is-loading');
      var loader = element.querySelector('.loading-overlay');
      if (loader) loader.remove();
    };
  };

  /**
   * Sticky Header
   */
  DropPro.initStickyHeader = function() {
    var header = document.querySelector('.header');
    if (!header) return;

    var lastScroll = 0;
    var headerHeight = header.offsetHeight;
    var isSticky = header.classList.contains('is-sticky');

    if (!isSticky) return;

    window.addEventListener('scroll', DropPro.utils.throttle(function() {
      var currentScroll = window.pageYOffset;
      
      if (currentScroll <= 0) {
        header.classList.remove('is-hidden');
        header.classList.remove('is-scrolled');
        return;
      }

      header.classList.add('is-scrolled');
      
      if (currentScroll > lastScroll && currentScroll > headerHeight) {
        header.classList.add('is-hidden');
      } else {
        header.classList.remove('is-hidden');
      }
      
      lastScroll = currentScroll;
    }, 100));
  };

  /**
   * Mobile Menu
   */
  DropPro.initMobileMenu = function() {
    var toggle = document.querySelector('.mobile-menu-toggle');
    var menu = document.querySelector('.mobile-menu');
    var overlay = document.querySelector('.mobile-menu-overlay');
    var closeBtn = document.querySelector('.mobile-menu-close');
    
    if (!toggle || !menu) return;

    function openMenu() {
      menu.classList.add('is-open');
      if (overlay) overlay.classList.add('is-open');
      document.body.classList.add('menu-open');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
      menu.classList.remove('is-open');
      if (overlay) overlay.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    if (overlay) overlay.addEventListener('click', closeMenu);

    // Handle submenu toggles
    var submenuToggles = menu.querySelectorAll('.mobile-menu-link.has-submenu');
    submenuToggles.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var submenu = this.nextElementSibling;
        if (submenu && submenu.classList.contains('mobile-submenu')) {
          submenu.classList.toggle('is-open');
          this.setAttribute('aria-expanded', submenu.classList.contains('is-open'));
        }
      });
    });

    // Back buttons in submenu
    var backBtns = menu.querySelectorAll('.mobile-submenu-back');
    backBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var submenu = this.closest('.mobile-submenu');
        if (submenu) {
          submenu.classList.remove('is-open');
        }
      });
    });
  };

  /**
   * Scroll Animations
   */
  DropPro.initScrollAnimations = function() {
    var reveals = document.querySelectorAll('.reveal, [data-aos]');
    if (!reveals.length) return;

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          var delay = entry.target.dataset.aosDelay || 0;
          entry.target.style.transitionDelay = delay + 'ms';
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(function(reveal) {
      observer.observe(reveal);
    });
  };

  /**
   * Quantity Selectors
   */
  DropPro.initQuantitySelectors = function() {
    document.addEventListener('click', function(e) {
      var btn = e.target.closest('.quantity-btn');
      if (!btn) return;

      var container = btn.closest('.quantity-selector');
      var input = container.querySelector('.quantity-input');
      if (!input) return;

      var currentValue = parseInt(input.value) || 1;
      var min = parseInt(input.min) || 1;
      var max = parseInt(input.max) || 9999;
      var action = btn.dataset.action;
      
      if (action === 'decrease' && currentValue > min) {
        input.value = currentValue - 1;
      } else if (action === 'increase' && currentValue < max) {
        input.value = currentValue + 1;
      }
      
      // Trigger animation
      input.classList.add('quantity-changed');
      setTimeout(function() {
        input.classList.remove('quantity-changed');
      }, 200);
      
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };

  /**
   * Cart Drawer
   */
  DropPro.initCartDrawer = function() {
    var drawer = document.querySelector('.cart-drawer');
    var overlay = document.querySelector('.cart-drawer-overlay');
    var openBtns = document.querySelectorAll('[data-cart-drawer-open]');
    var closeBtn = document.querySelector('.cart-drawer-close');
    
    if (!drawer) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      if (overlay) overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      drawer.setAttribute('aria-hidden', 'false');
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      if (overlay) overlay.classList.remove('is-open');
      document.body.style.overflow = '';
      drawer.setAttribute('aria-hidden', 'true');
    }

    openBtns.forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        openDrawer();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);

    // Close on escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    // Listen for cart updates
    document.addEventListener('cart:updated', function() {
      DropPro.updateCartDrawer();
    });

    // Open drawer after add to cart
    document.addEventListener('cart:item-added', function() {
      if (window.theme && window.theme.cartType === 'drawer') {
        openDrawer();
      }
    });
  };

  /**
   * Update Cart Drawer
   */
  DropPro.updateCartDrawer = function() {
    DropPro.cart.get().then(function(cart) {
      // Update cart count badges
      var countElements = document.querySelectorAll('.cart-count');
      countElements.forEach(function(el) {
        el.textContent = cart.item_count;
        el.style.display = cart.item_count > 0 ? 'flex' : 'none';
        
        // Animate badge
        el.classList.add('badge-pulse');
        setTimeout(function() {
          el.classList.remove('badge-pulse');
        }, 600);
      });

      // Update free shipping bar
      DropPro.updateFreeShippingBar(cart.total_price);

      // Refresh drawer content via section rendering
      fetch('/?section_id=cart-drawer').then(function(response) {
        return response.text();
      }).then(function(html) {
        var parser = new DOMParser();
        var doc = parser.parseFromString(html, 'text/html');
        var newContent = doc.querySelector('.cart-drawer-items');
        var currentContent = document.querySelector('.cart-drawer-items');
        if (newContent && currentContent) {
          currentContent.innerHTML = newContent.innerHTML;
        }
      }).catch(function(e) {
        console.log('Section rendering not available');
      });
    });
  };

  /**
   * Update Free Shipping Bar
   */
  DropPro.updateFreeShippingBar = function(cartTotal) {
    var bars = document.querySelectorAll('.free-shipping-bar');
    bars.forEach(function(bar) {
      var threshold = parseInt(bar.dataset.threshold) * 100;
      var progress = Math.min((cartTotal / threshold) * 100, 100);
      var remaining = threshold - cartTotal;

      var fill = bar.querySelector('.free-shipping-fill');
      var text = bar.querySelector('.free-shipping-text');

      if (fill) {
        fill.style.width = progress + '%';
        fill.style.transition = 'width 0.5s ease';
      }

      if (text) {
        if (remaining <= 0) {
          text.innerHTML = '<span class="free-shipping-achieved">Masz darmową dostawę!</span>';
        } else {
          text.innerHTML = 'Brakuje Ci jeszcze <strong>' + DropPro.utils.formatMoney(remaining) + '</strong> do darmowej dostawy!';
        }
      }
    });
  };

  /**
   * FAQ Accordions
   */
  DropPro.initAccordions = function() {
    var questions = document.querySelectorAll('.faq-question');
    
    questions.forEach(function(question) {
      question.addEventListener('click', function() {
        var item = this.closest('.faq-item');
        var answer = item.querySelector('.faq-answer');
        var isOpen = item.classList.contains('is-open');
        
        // Close all other items
        document.querySelectorAll('.faq-item.is-open').forEach(function(openItem) {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
            var openAnswer = openItem.querySelector('.faq-answer');
            if (openAnswer) openAnswer.style.maxHeight = '0';
          }
        });
        
        // Toggle current item
        item.classList.toggle('is-open', !isOpen);
        
        if (answer) {
          if (!isOpen) {
            answer.style.maxHeight = answer.scrollHeight + 'px';
          } else {
            answer.style.maxHeight = '0';
          }
        }
      });
    });
  };

  /**
   * Sales Popup
   */
  DropPro.initSalesPopup = function() {
    var popup = document.querySelector('.sales-popup');
    if (!popup || popup.dataset.enabled !== 'true') return;

    var interval = parseInt(popup.dataset.interval) * 1000 || 15000;
    var names = ['Anna', 'Tomasz', 'Kasia', 'Piotr', 'Magda', 'Marcin', 'Ola', 'Kamil', 'Ewa', 'Bartek'];
    var locations = ['Warszawa', 'Kraków', 'Wrocław', 'Poznań', 'Gdańsk', 'Łódź', 'Katowice', 'Szczecin', 'Lublin', 'Bydgoszcz'];
    var times = ['właśnie', '1 minutę temu', '2 minuty temu', '5 minut temu', '8 minut temu', '12 minut temu'];

    function showPopup() {
      var nameEl = popup.querySelector('.sales-popup-name');
      var locationEl = popup.querySelector('.sales-popup-location');
      var timeEl = popup.querySelector('.sales-popup-time');

      if (nameEl) nameEl.textContent = names[Math.floor(Math.random() * names.length)];
      if (locationEl) locationEl.textContent = locations[Math.floor(Math.random() * locations.length)];
      if (timeEl) timeEl.textContent = times[Math.floor(Math.random() * times.length)];

      popup.classList.add('is-visible');

      setTimeout(function() {
        popup.classList.remove('is-visible');
      }, 5000);
    }

    // Show first popup after delay
    setTimeout(function() {
      showPopup();
      setInterval(showPopup, interval);
    }, 5000);

    // Close button
    var closeBtn = popup.querySelector('.sales-popup-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        popup.classList.remove('is-visible');
      });
    }
  };

  /**
   * Exit Intent Popup
   */
  DropPro.initExitIntent = function() {
    var popup = document.querySelector('.exit-popup-overlay');
    if (!popup || popup.dataset.enabled !== 'true') return;

    var shown = sessionStorage.getItem('exitPopupShown');
    if (shown) return;

    var triggered = false;

    document.addEventListener('mouseout', function(e) {
      if (e.clientY < 10 && !triggered) {
        popup.classList.add('is-visible');
        sessionStorage.setItem('exitPopupShown', 'true');
        triggered = true;
      }
    });

    // Mobile: trigger on back button or scroll up fast
    var lastScrollY = window.scrollY;
    window.addEventListener('scroll', DropPro.utils.throttle(function() {
      var currentScrollY = window.scrollY;
      if (currentScrollY < lastScrollY - 100 && currentScrollY < 200 && !triggered) {
        popup.classList.add('is-visible');
        sessionStorage.setItem('exitPopupShown', 'true');
        triggered = true;
      }
      lastScrollY = currentScrollY;
    }, 200));

    // Close handlers
    var closeBtn = popup.querySelector('.exit-popup-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function() {
        popup.classList.remove('is-visible');
      });
    }

    popup.addEventListener('click', function(e) {
      if (e.target === popup) {
        popup.classList.remove('is-visible');
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && popup.classList.contains('is-visible')) {
        popup.classList.remove('is-visible');
      }
    });
  };

  /**
   * Countdown Timer
   */
  DropPro.initCountdown = function() {
    var timers = document.querySelectorAll('.countdown-timer');
    
    timers.forEach(function(timer) {
      var endDate = new Date(timer.dataset.end).getTime();
      if (isNaN(endDate)) return;
      
      function updateTimer() {
        var now = new Date().getTime();
        var distance = endDate - now;

        if (distance < 0) {
          timer.innerHTML = '<span class="countdown-expired">Promocja zakończona</span>';
          return;
        }

        var days = Math.floor(distance / (1000 * 60 * 60 * 24));
        var hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        var seconds = Math.floor((distance % (1000 * 60)) / 1000);

        var daysEl = timer.querySelector('[data-days]');
        var hoursEl = timer.querySelector('[data-hours]');
        var minutesEl = timer.querySelector('[data-minutes]');
        var secondsEl = timer.querySelector('[data-seconds]');

        if (daysEl) {
          var newDays = days.toString().padStart(2, '0');
          if (daysEl.textContent !== newDays) {
            daysEl.classList.add('flip');
            setTimeout(function() { daysEl.classList.remove('flip'); }, 300);
          }
          daysEl.textContent = newDays;
        }
        if (hoursEl) {
          var newHours = hours.toString().padStart(2, '0');
          if (hoursEl.textContent !== newHours) {
            hoursEl.classList.add('flip');
            setTimeout(function() { hoursEl.classList.remove('flip'); }, 300);
          }
          hoursEl.textContent = newHours;
        }
        if (minutesEl) {
          var newMins = minutes.toString().padStart(2, '0');
          if (minutesEl.textContent !== newMins) {
            minutesEl.classList.add('flip');
            setTimeout(function() { minutesEl.classList.remove('flip'); }, 300);
          }
          minutesEl.textContent = newMins;
        }
        if (secondsEl) {
          var newSecs = seconds.toString().padStart(2, '0');
          if (secondsEl.textContent !== newSecs) {
            secondsEl.classList.add('flip');
            setTimeout(function() { secondsEl.classList.remove('flip'); }, 300);
          }
          secondsEl.textContent = newSecs;
        }
      }

      updateTimer();
      setInterval(updateTimer, 1000);
    });
  };

  /**
   * Product Gallery
   */
  DropPro.initProductGallery = function() {
    var galleries = document.querySelectorAll('.product-gallery');
    
    galleries.forEach(function(gallery) {
      var mainImage = gallery.querySelector('.product-gallery-main img');
      var thumbs = gallery.querySelectorAll('.product-gallery-thumb');
      
      if (!mainImage || !thumbs.length) return;

      thumbs.forEach(function(thumb) {
        thumb.addEventListener('click', function() {
          var newSrc = this.dataset.src;
          var newSrcset = this.dataset.srcset;

          // Animate image change
          mainImage.style.opacity = '0';
          mainImage.style.transform = 'scale(0.95)';
          
          setTimeout(function() {
            mainImage.src = newSrc;
            if (newSrcset) mainImage.srcset = newSrcset;
            mainImage.style.opacity = '1';
            mainImage.style.transform = 'scale(1)';
          }, 200);

          thumbs.forEach(function(t) { t.classList.remove('is-active'); });
          this.classList.add('is-active');
        });
      });

      // Add zoom on hover for main image
      var mainContainer = gallery.querySelector('.product-gallery-main');
      if (mainContainer) {
        mainContainer.addEventListener('mousemove', function(e) {
          var rect = this.getBoundingClientRect();
          var x = (e.clientX - rect.left) / rect.width * 100;
          var y = (e.clientY - rect.top) / rect.height * 100;
          mainImage.style.transformOrigin = x + '% ' + y + '%';
        });

        mainContainer.addEventListener('mouseenter', function() {
          mainImage.style.transform = 'scale(1.5)';
        });

        mainContainer.addEventListener('mouseleave', function() {
          mainImage.style.transform = 'scale(1)';
          mainImage.style.transformOrigin = 'center center';
        });
      }
    });
  };

  /**
   * Visitor Counter
   */
  DropPro.initVisitorCounter = function() {
    var counters = document.querySelectorAll('.visitor-count-number');
    
    counters.forEach(function(counter) {
      var min = parseInt(counter.dataset.min) || 5;
      var max = parseInt(counter.dataset.max) || 25;
      var current = Math.floor(Math.random() * (max - min + 1)) + min;
      
      counter.textContent = current;

      // Randomly update with animation
      setInterval(function() {
        var change = Math.random() > 0.5 ? 1 : -1;
        var newValue = Math.max(min, Math.min(max, current + change));
        
        if (newValue !== current) {
          counter.classList.add('counter-change');
          setTimeout(function() {
            counter.textContent = newValue;
            counter.classList.remove('counter-change');
          }, 150);
          current = newValue;
        }
      }, 8000 + Math.random() * 7000);
    });
  };

  /**
   * Quick Add to Cart
   */
  DropPro.initQuickAdd = function() {
    document.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-add-to-cart]');
      if (!btn) return;

      var variantId = btn.dataset.variantId;
      if (!variantId) return;

      e.preventDefault();

      var originalText = btn.textContent;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-small"></span> Dodawanie...';

      DropPro.cart.add([{ id: parseInt(variantId), quantity: 1 }])
        .then(function() {
          btn.textContent = 'Dodano!';
          btn.classList.add('btn-success');
          setTimeout(function() {
            btn.textContent = originalText;
            btn.classList.remove('btn-success');
            btn.disabled = false;
          }, 2000);
        })
        .catch(function() {
          btn.textContent = 'Błąd';
          setTimeout(function() {
            btn.textContent = originalText;
            btn.disabled = false;
          }, 2000);
        });
    });
  };

  /**
   * Smooth Scroll
   */
  DropPro.initSmoothScroll = function() {
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
      anchor.addEventListener('click', function(e) {
        var targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          var headerHeight = document.querySelector('.header')?.offsetHeight || 0;
          var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  };

  /**
   * Lazy Load Images
   */
  DropPro.initLazyLoad = function() {
    if ('loading' in HTMLImageElement.prototype) return; // Native lazy loading supported

    var lazyImages = document.querySelectorAll('img[loading="lazy"]');
    
    var imageObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          img.src = img.dataset.src || img.src;
          if (img.dataset.srcset) img.srcset = img.dataset.srcset;
          imageObserver.unobserve(img);
        }
      });
    }, {
      rootMargin: '50px 0px'
    });

    lazyImages.forEach(function(img) {
      imageObserver.observe(img);
    });
  };

  /**
   * Parallax Effect
   */
  DropPro.initParallax = function() {
    var parallaxElements = document.querySelectorAll('[data-parallax]');
    if (!parallaxElements.length) return;

    window.addEventListener('scroll', DropPro.utils.throttle(function() {
      var scrolled = window.pageYOffset;
      
      parallaxElements.forEach(function(el) {
        var speed = parseFloat(el.dataset.parallax) || 0.5;
        var yPos = -(scrolled * speed);
        el.style.transform = 'translate3d(0, ' + yPos + 'px, 0)';
      });
    }, 16));
  };

  /**
   * Back to Top Button
   */
  DropPro.initBackToTop = function() {
    var btn = document.querySelector('.back-to-top');
    if (!btn) {
      // Create button if not exists
      btn = document.createElement('button');
      btn.className = 'back-to-top';
      btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
      btn.setAttribute('aria-label', 'Back to top');
      document.body.appendChild(btn);
    }
    
    window.addEventListener('scroll', DropPro.utils.throttle(function() {
      if (window.pageYOffset > 500) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }, 100));
    
    btn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  /**
   * Scroll Progress Indicator
   */
  DropPro.initScrollProgress = function() {
    var progressBar = document.querySelector('.scroll-progress');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'scroll-progress';
      document.body.appendChild(progressBar);
    }
    
    window.addEventListener('scroll', DropPro.utils.throttle(function() {
      var winHeight = document.documentElement.scrollHeight - window.innerHeight;
      var scrolled = (window.pageYOffset / winHeight) * 100;
      progressBar.style.width = scrolled + '%';
    }, 16));
  };

  /**
   * Image Lazy Load with Fade In
   */
  DropPro.initEnhancedLazyLoad = function() {
    var images = document.querySelectorAll('img[data-lazy-src]');
    if (!images.length) return;
    
    var imageObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          img.classList.add('img-loading');
          
          var newImg = new Image();
          newImg.onload = function() {
            img.src = img.dataset.lazySrc;
            if (img.dataset.lazySrcset) img.srcset = img.dataset.lazySrcset;
            img.classList.remove('img-loading');
            img.classList.add('animate-fadeIn');
          };
          newImg.src = img.dataset.lazySrc;
          
          imageObserver.unobserve(img);
        }
      });
    }, { rootMargin: '100px 0px' });
    
    images.forEach(function(img) {
      imageObserver.observe(img);
    });
  };

  // Add these to the initialization
  document.addEventListener('DOMContentLoaded', function() {
    DropPro.initBackToTop();
    DropPro.initScrollProgress();
    DropPro.initEnhancedLazyLoad();
  });

  /**
   * Copy to Clipboard
   */
  DropPro.copyToClipboard = function(text, successCallback) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function() {
        if (successCallback) successCallback();
        DropPro.utils.showNotification('Skopiowano do schowka!', 'success');
      }).catch(function() {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
    
    function fallbackCopy(text) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        if (successCallback) successCallback();
        DropPro.utils.showNotification('Skopiowano do schowka!', 'success');
      } catch (e) {
        DropPro.utils.showNotification('Nie udało się skopiować', 'error');
      }
      document.body.removeChild(textarea);
    }
  };

  /**
   * Share Product
   */
  DropPro.shareProduct = function(url, title) {
    if (navigator.share) {
      navigator.share({
        title: title || document.title,
        url: url || window.location.href
      }).catch(function() {});
    } else {
      DropPro.copyToClipboard(url || window.location.href);
    }
  };

  // Initialize share buttons
  document.addEventListener('click', function(e) {
    var shareBtn = e.target.closest('[data-share]');
    if (shareBtn) {
      e.preventDefault();
      DropPro.shareProduct(shareBtn.dataset.shareUrl, shareBtn.dataset.shareTitle);
    }
  });

  // Initialize coupon copy buttons
  document.addEventListener('click', function(e) {
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      e.preventDefault();
      var code = copyBtn.dataset.copy;
      DropPro.copyToClipboard(code, function() {
        var originalText = copyBtn.textContent;
        copyBtn.textContent = 'Skopiowano!';
        copyBtn.classList.add('btn-success');
        setTimeout(function() {
          copyBtn.textContent = originalText;
          copyBtn.classList.remove('btn-success');
        }, 2000);
      });
    }
  });

})();