/**
 * DropPro Theme - Global JavaScript
 * Core functionality for Shopify dropshipping theme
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
      var formatString = format || window.theme.moneyFormat;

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

      switch (formatString.match(placeholderRegex)[1]) {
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
    }
  };

  /**
   * Cart Functions
   */
  DropPro.cart = {
    // Get cart
    get: function() {
      return fetch(window.theme.routes.cart_url + '.js', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }).then(function(response) {
        return response.json();
      });
    },

    // Add to cart
    add: function(items) {
      return fetch(window.theme.routes.cart_add_url + '.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ items: items })
      }).then(function(response) {
        return response.json();
      }).then(function(data) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        return data;
      });
    },

    // Update cart
    update: function(updates) {
      return fetch(window.theme.routes.cart_update_url + '.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ updates: updates })
      }).then(function(response) {
        return response.json();
      }).then(function(data) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        return data;
      });
    },

    // Change cart item
    change: function(line, quantity) {
      return fetch(window.theme.routes.cart_change_url + '.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ line: line, quantity: quantity })
      }).then(function(response) {
        return response.json();
      }).then(function(data) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
        return data;
      });
    },

    // Remove from cart
    remove: function(line) {
      return this.change(line, 0);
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
        headers: {
          'Content-Type': 'application/json'
        }
      }).then(function(response) {
        return response.json();
      });
    },

    // Get variant by options
    getVariantFromOptions: function(product, options) {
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
    // Initialize sticky header
    DropPro.initStickyHeader();
    
    // Initialize mobile menu
    DropPro.initMobileMenu();
    
    // Initialize scroll animations
    DropPro.initScrollAnimations();
    
    // Initialize quantity selectors
    DropPro.initQuantitySelectors();
    
    // Initialize cart drawer
    DropPro.initCartDrawer();
    
    // Initialize FAQ accordions
    DropPro.initAccordions();
    
    // Initialize sales popup
    DropPro.initSalesPopup();
    
    // Initialize exit intent
    DropPro.initExitIntent();
    
    // Initialize countdown timers
    DropPro.initCountdown();
  });

  /**
   * Sticky Header
   */
  DropPro.initStickyHeader = function() {
    var header = document.querySelector('.header');
    if (!header || !header.classList.contains('is-sticky')) return;

    var lastScroll = 0;
    var headerHeight = header.offsetHeight;

    window.addEventListener('scroll', DropPro.utils.throttle(function() {
      var currentScroll = window.pageYOffset;
      
      if (currentScroll <= 0) {
        header.classList.remove('is-hidden');
        return;
      }
      
      if (currentScroll > lastScroll && currentScroll > headerHeight) {
        // Scrolling down
        header.classList.add('is-hidden');
      } else {
        // Scrolling up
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
    
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function() {
      menu.classList.toggle('is-open');
      overlay && overlay.classList.toggle('is-open');
      document.body.classList.toggle('menu-open');
    });

    overlay && overlay.addEventListener('click', function() {
      menu.classList.remove('is-open');
      overlay.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    });
  };

  /**
   * Scroll Animations
   */
  DropPro.initScrollAnimations = function() {
    var reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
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
      if (e.target.matches('.quantity-btn')) {
        var btn = e.target;
        var input = btn.parentElement.querySelector('.quantity-input');
        var currentValue = parseInt(input.value) || 1;
        var min = parseInt(input.min) || 1;
        var max = parseInt(input.max) || 9999;
        
        if (btn.dataset.action === 'decrease' && currentValue > min) {
          input.value = currentValue - 1;
        } else if (btn.dataset.action === 'increase' && currentValue < max) {
          input.value = currentValue + 1;
        }
        
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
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
      overlay && overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      overlay && overlay.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    openBtns.forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        openDrawer();
      });
    });

    closeBtn && closeBtn.addEventListener('click', closeDrawer);
    overlay && overlay.addEventListener('click', closeDrawer);

    // Listen for cart updates
    document.addEventListener('cart:updated', function() {
      DropPro.updateCartDrawer();
    });

    // Open drawer after add to cart (if cart type is drawer)
    if (window.theme.cartType === 'drawer') {
      document.addEventListener('product:added', openDrawer);
    }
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
      });

      // Update free shipping bar
      DropPro.updateFreeShippingBar(cart.total_price);
    });
  };

  /**
   * Update Free Shipping Bar
   */
  DropPro.updateFreeShippingBar = function(cartTotal) {
    var bar = document.querySelector('.free-shipping-bar');
    if (!bar) return;

    var threshold = parseInt(bar.dataset.threshold) * 100; // Convert to cents
    var progress = Math.min((cartTotal / threshold) * 100, 100);
    var remaining = threshold - cartTotal;

    var fill = bar.querySelector('.free-shipping-fill');
    var text = bar.querySelector('.free-shipping-text');

    fill.style.width = progress + '%';

    if (remaining <= 0) {
      text.innerHTML = '<span class="free-shipping-achieved">' + 
        (bar.dataset.achievedText || 'You\'ve unlocked FREE shipping!') + '</span>';
    } else {
      text.innerHTML = 'You\'re only <strong>' + 
        DropPro.utils.formatMoney(remaining) + '</strong> away from FREE shipping!';
    }
  };

  /**
   * FAQ Accordions
   */
  DropPro.initAccordions = function() {
    var questions = document.querySelectorAll('.faq-question');
    
    questions.forEach(function(question) {
      question.addEventListener('click', function() {
        var item = this.closest('.faq-item');
        var isOpen = item.classList.contains('is-open');
        
        // Close all other items
        document.querySelectorAll('.faq-item.is-open').forEach(function(openItem) {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
          }
        });
        
        // Toggle current item
        item.classList.toggle('is-open', !isOpen);
      });
    });
  };

  /**
   * Sales Popup
   */
  DropPro.initSalesPopup = function() {
    var popup = document.querySelector('.sales-popup');
    if (!popup || !popup.dataset.enabled) return;

    var interval = parseInt(popup.dataset.interval) * 1000 || 15000;
    var names = ['John', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa', 'James', 'Anna'];
    var locations = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'London', 'Sydney', 'Toronto'];
    var times = ['just now', '2 minutes ago', '5 minutes ago', '12 minutes ago', '23 minutes ago'];

    function showPopup() {
      // Update popup content with random data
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
    closeBtn && closeBtn.addEventListener('click', function() {
      popup.classList.remove('is-visible');
    });
  };

  /**
   * Exit Intent Popup
   */
  DropPro.initExitIntent = function() {
    var popup = document.querySelector('.exit-popup-overlay');
    if (!popup || !popup.dataset.enabled) return;

    var shown = sessionStorage.getItem('exitPopupShown');
    if (shown) return;

    document.addEventListener('mouseout', function(e) {
      if (e.clientY < 10 && !shown) {
        popup.classList.add('is-visible');
        sessionStorage.setItem('exitPopupShown', 'true');
        shown = true;
      }
    });

    // Close handlers
    var closeBtn = popup.querySelector('.exit-popup-close');
    closeBtn && closeBtn.addEventListener('click', function() {
      popup.classList.remove('is-visible');
    });

    popup.addEventListener('click', function(e) {
      if (e.target === popup) {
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
      
      function updateTimer() {
        var now = new Date().getTime();
        var distance = endDate - now;

        if (distance < 0) {
          timer.innerHTML = '<span class="countdown-expired">Sale Ended</span>';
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

        if (daysEl) daysEl.textContent = days.toString().padStart(2, '0');
        if (hoursEl) hoursEl.textContent = hours.toString().padStart(2, '0');
        if (minutesEl) minutesEl.textContent = minutes.toString().padStart(2, '0');
        if (secondsEl) secondsEl.textContent = seconds.toString().padStart(2, '0');
      }

      updateTimer();
      setInterval(updateTimer, 1000);
    });
  };

  /**
   * Image Gallery
   */
  DropPro.initProductGallery = function(container) {
    if (!container) return;

    var mainImage = container.querySelector('.product-gallery-main img');
    var thumbs = container.querySelectorAll('.product-gallery-thumb');

    thumbs.forEach(function(thumb) {
      thumb.addEventListener('click', function() {
        var newSrc = this.dataset.src;
        var newSrcset = this.dataset.srcset;

        mainImage.src = newSrc;
        if (newSrcset) mainImage.srcset = newSrcset;

        thumbs.forEach(function(t) { t.classList.remove('is-active'); });
        this.classList.add('is-active');
      });
    });
  };

  /**
   * Visitor Counter (simulated)
   */
  DropPro.initVisitorCounter = function() {
    var counters = document.querySelectorAll('.visitor-count-number');
    
    counters.forEach(function(counter) {
      var min = parseInt(counter.dataset.min) || 5;
      var max = parseInt(counter.dataset.max) || 25;
      var current = Math.floor(Math.random() * (max - min + 1)) + min;
      
      counter.textContent = current;

      // Randomly update
      setInterval(function() {
        var change = Math.random() > 0.5 ? 1 : -1;
        current = Math.max(min, Math.min(max, current + change));
        counter.textContent = current;
      }, 30000);
    });
  };

})();