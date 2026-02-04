import React from 'react';
import './App.css';

function App() {
  return (
    <div className="theme-preview">
      {/* Announcement Bar */}
      <div className="announcement-bar">
        🔥 FREE SHIPPING on orders over $50! Limited time offer
      </div>

      {/* Header */}
      <header className="header">
        <div className="page-width header-inner">
          <div className="header-logo">DropPro Store</div>
          <nav className="header-nav">
            <a href="#home">Home</a>
            <a href="#shop">Shop</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="header-icons">
            <button className="header-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            <button className="header-icon cart-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              <span className="cart-count">2</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="page-width hero-content">
          <span className="hero-subtitle">LIMITED TIME OFFER</span>
          <h1 className="hero-title">Transform Your Life Today</h1>
          <p className="hero-text">Discover the product that's changing everything. Join thousands of satisfied customers.</p>
          <div className="hero-buttons">
            <button className="btn btn-primary btn-large">Shop Now</button>
            <button className="btn btn-secondary btn-large">Learn More</button>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="ticker">
        <div className="ticker-content">
          <span>★ Free Shipping on Orders $50+</span>
          <span>★ 30-Day Money Back Guarantee</span>
          <span>★ Premium Quality Products</span>
          <span>★ Trusted by 10,000+ Customers</span>
          <span>★ Free Shipping on Orders $50+</span>
          <span>★ 30-Day Money Back Guarantee</span>
        </div>
      </div>

      {/* Featured Product */}
      <section className="featured-product section-padding">
        <div className="page-width product-grid">
          <div className="product-gallery">
            <div className="product-main-image">
              <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600" alt="Product" />
              <span className="badge-sale">-30%</span>
            </div>
            <div className="product-thumbs">
              <div className="thumb active"><img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100" alt="Thumb 1" /></div>
              <div className="thumb"><img src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=100" alt="Thumb 2" /></div>
              <div className="thumb"><img src="https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=100" alt="Thumb 3" /></div>
            </div>
          </div>
          <div className="product-info">
            <div className="product-rating">
              <div className="stars">★★★★★</div>
              <span className="rating-count">(127 reviews)</span>
            </div>
            <h1 className="product-title">Premium Smart Watch Pro</h1>
            <div className="product-price">
              <span className="price-current">$69.99</span>
              <span className="price-compare">$99.99</span>
              <span className="price-save">Save 30%</span>
            </div>
            <p className="product-description">
              Experience the future on your wrist. Track fitness, receive notifications, and stay connected with our premium smartwatch.
            </p>
            <div className="product-options">
              <label>Color: <span>Black</span></label>
              <div className="color-swatches">
                <button className="swatch active" style={{background: '#1a1a1a'}}></button>
                <button className="swatch" style={{background: '#c0c0c0'}}></button>
                <button className="swatch" style={{background: '#b8860b'}}></button>
              </div>
            </div>
            <div className="quantity-wrapper">
              <label>Quantity:</label>
              <div className="quantity-selector">
                <button>-</button>
                <span>1</span>
                <button>+</button>
              </div>
            </div>
            <div className="product-buttons">
              <button className="btn btn-primary btn-large btn-full">Add to Cart</button>
            </div>
            <div className="urgency-items">
              <div className="urgency-item">
                <span className="dot"></span>
                <span>12 people are viewing this right now</span>
              </div>
              <div className="urgency-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <span>Order within <strong>2h 34m</strong> to get it by <strong>Feb 8</strong></span>
              </div>
            </div>
            <div className="trust-badges">
              <div className="badge">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <span>Free Shipping</span>
              </div>
              <div className="badge">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span>Secure Checkout</span>
              </div>
              <div className="badge">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
                <span>30-Day Returns</span>
              </div>
              <div className="badge">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span>Quality Assured</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features section-padding">
        <div className="page-width">
          <div className="section-header">
            <span className="section-subtitle">WHY CHOOSE US</span>
            <h2>What Makes Us Different</h2>
          </div>
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
              </div>
              <h3>Free Shipping</h3>
              <p>On all orders over $50</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <h3>Secure Payment</h3>
              <p>100% secure transactions</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
              </div>
              <h3>Easy Returns</h3>
              <p>30-day money back guarantee</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <h3>Top Rated</h3>
              <p>Loved by 10,000+ customers</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials section-padding">
        <div className="page-width">
          <div className="section-header">
            <span className="section-subtitle">TESTIMONIALS</span>
            <h2>What Our Customers Say</h2>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p>"This product has completely changed my life! I can't imagine going back to the way things were before. Amazing quality!"</p>
              <div className="author">
                <div className="avatar">S</div>
                <div className="author-info">
                  <span className="name">Sarah M.</span>
                  <span className="verified">✓ Verified Buyer</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p>"I was skeptical at first, but after using it for a week, I'm a believer. The results speak for themselves!"</p>
              <div className="author">
                <div className="avatar">J</div>
                <div className="author-info">
                  <span className="name">John D.</span>
                  <span className="verified">✓ Verified Buyer</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p>"Best purchase I've made this year. Customer service was exceptional and the product exceeded my expectations."</p>
              <div className="author">
                <div className="avatar">E</div>
                <div className="author-info">
                  <span className="name">Emily R.</span>
                  <span className="verified">✓ Verified Buyer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq section-padding">
        <div className="page-width">
          <div className="section-header">
            <span className="section-subtitle">FAQ</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="faq-list">
            <div className="faq-item open">
              <button className="faq-question">
                How does shipping work?
                <span className="faq-icon">+</span>
              </button>
              <div className="faq-answer">
                <p>We offer free shipping on all orders over $50. Orders are processed within 1-2 business days and delivered within 5-7 business days.</p>
              </div>
            </div>
            <div className="faq-item">
              <button className="faq-question">
                What is your return policy?
                <span className="faq-icon">+</span>
              </button>
            </div>
            <div className="faq-item">
              <button className="faq-question">
                Is this product safe to use?
                <span className="faq-icon">+</span>
              </button>
            </div>
            <div className="faq-item">
              <button className="faq-question">
                How can I track my order?
                <span className="faq-icon">+</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter section-padding">
        <div className="page-width">
          <div className="newsletter-content">
            <h2>Subscribe & Save 10%</h2>
            <p>Get exclusive deals and updates straight to your inbox</p>
            <form className="newsletter-form">
              <input type="email" placeholder="Enter your email" />
              <button type="submit" className="btn btn-accent">Subscribe</button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="page-width">
          <div className="footer-grid">
            <div className="footer-block">
              <h3 className="footer-logo">DropPro Store</h3>
              <p>Your trusted destination for quality products. We deliver excellence in every order.</p>
              <div className="social-links">
                <a href="#facebook">f</a>
                <a href="#instagram">in</a>
                <a href="#twitter">X</a>
              </div>
            </div>
            <div className="footer-block">
              <h4>Shop</h4>
              <ul>
                <li><a href="#products">All Products</a></li>
                <li><a href="#new">New Arrivals</a></li>
                <li><a href="#sale">Sale</a></li>
              </ul>
            </div>
            <div className="footer-block">
              <h4>Support</h4>
              <ul>
                <li><a href="#contact">Contact Us</a></li>
                <li><a href="#shipping">Shipping Info</a></li>
                <li><a href="#returns">Returns</a></li>
              </ul>
            </div>
            <div className="footer-block">
              <h4>Company</h4>
              <ul>
                <li><a href="#about">About Us</a></li>
                <li><a href="#privacy">Privacy Policy</a></li>
                <li><a href="#terms">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2025 DropPro Store. All rights reserved.</p>
            <div className="payment-icons">💳 Payment Methods</div>
          </div>
        </div>
      </footer>

      {/* Sales Popup */}
      <div className="sales-popup">
        <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60" alt="Product" />
        <div className="popup-content">
          <p className="popup-title">Someone from <strong>New York</strong></p>
          <p className="popup-text">just purchased <strong>Smart Watch Pro</strong></p>
          <p className="popup-time">2 minutes ago</p>
        </div>
        <button className="popup-close">×</button>
      </div>
    </div>
  );
}

export default App;
