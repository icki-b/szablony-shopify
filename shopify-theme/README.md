# DropPro Theme - Professional Shopify Theme for Dropshipping

A high-converting Shopify Liquid theme optimized for dropshipping stores, inspired by Shrine Pro. Perfect for single-product stores or small catalogs.

## Features

### Conversion-Focused Design
- **Trust badges** - Build customer confidence with security, shipping, and guarantee badges
- **Urgency elements** - Stock countdown, visitor counter, and shipping estimate
- **Sales popup** - Social proof notifications for recent purchases
- **Exit intent popup** - Capture leaving visitors with discount offers
- **Countdown timer** - Create urgency with sale countdowns

### E-commerce Features
- **Advanced cart drawer** - Slide-out cart with upsells and free shipping bar
- **Quick view modal** - Preview products without leaving the page
- **Variant selectors** - Color swatches and option buttons
- **Product galleries** - Thumbnail navigation with zoom
- **Free shipping bar** - Progress indicator toward free shipping

### Sections Included
1. **Hero Banner** - Full-width hero with video/image support
2. **Featured Product** - Showcase your main product with all conversion elements
3. **Features Grid** - Icon-based benefits display
4. **Testimonials** - Customer reviews carousel/grid
5. **FAQ Accordion** - Collapsible Q&A section
6. **Image with Text** - Split layout for storytelling
7. **Before/After** - Interactive comparison slider
8. **Newsletter** - Email capture with promotional messaging
9. **Logo List** - Trust bar for press/partner logos
10. **Countdown Timer** - Sale urgency banner
11. **Announcement Ticker** - Scrolling promo messages
12. **Video Section** - YouTube/Vimeo/MP4 embeds
13. **Rich Text** - General purpose content block
14. **Featured Collection** - Product grid showcase

### Technical Features
- Mobile-first responsive design
- CSS custom properties for easy theming
- Semantic HTML5 with accessibility in mind
- Lazy loading for images
- Smooth scroll animations
- Web Components for interactive elements

## Installation

### Option 1: Upload via Shopify Admin
1. Zip the entire `shopify-theme` folder
2. Go to **Online Store > Themes** in your Shopify admin
3. Click **Add theme > Upload zip file**
4. Select your zipped theme file

### Option 2: Using Shopify CLI
```bash
# Install Shopify CLI if not already installed
npm install -g @shopify/cli @shopify/theme

# Navigate to theme directory
cd shopify-theme

# Push to your store
shopify theme push
```

### Option 3: GitHub Integration
1. Push this theme to a GitHub repository
2. In Shopify admin, go to **Online Store > Themes**
3. Click **Add theme > Connect from GitHub**
4. Select your repository

## Theme Structure

```
shopify-theme/
├── assets/
│   ├── base.css                 # Core styles
│   ├── component-animations.css # Animation utilities
│   ├── password.css             # Password page styles
│   ├── global.js                # Core JavaScript
│   ├── cart.js                  # Cart functionality
│   └── product-form.js          # Product form handling
├── config/
│   ├── settings_schema.json     # Theme settings schema
│   └── settings_data.json       # Default settings
├── layout/
│   ├── theme.liquid             # Main layout
│   └── password.liquid          # Password page layout
├── locales/
│   └── en.default.json          # English translations
├── sections/
│   ├── header.liquid            # Site header
│   ├── footer.liquid            # Site footer
│   ├── hero-banner.liquid       # Hero section
│   ├── featured-product.liquid  # Product showcase
│   ├── features.liquid          # Benefits grid
│   ├── testimonials.liquid      # Reviews
│   ├── faq.liquid               # FAQ accordion
│   └── ...                      # More sections
├── snippets/
│   ├── css-variables.liquid     # CSS custom properties
│   ├── meta-tags.liquid         # SEO meta tags
│   ├── product-card.liquid      # Product card component
│   ├── cart-drawer.liquid       # Slide-out cart
│   ├── icon.liquid              # SVG icons
│   └── ...                      # More snippets
└── templates/
    ├── index.json               # Homepage template
    ├── product.liquid           # Product page
    ├── collection.liquid        # Collection page
    ├── cart.liquid              # Cart page
    └── customers/               # Customer account pages
```

## Customization

### Theme Settings
Access all theme settings in **Online Store > Themes > Customize > Theme settings**:

- **Colors** - Primary, secondary, accent, backgrounds, text
- **Typography** - Heading and body fonts with scale
- **Header** - Logo, announcement bar, sticky header
- **Product Page** - Layout, trust badges, urgency elements
- **Cart** - Drawer vs page, upsells, free shipping bar
- **Footer** - Newsletter, social links, payment icons
- **Conversion Tools** - Countdown, exit popup, sales popup

### Adding Sections
1. In the theme customizer, click **Add section**
2. Choose from available section types
3. Configure section settings and blocks
4. Drag to reorder

### Custom CSS
Add custom CSS in **Theme settings > Custom CSS** or edit `assets/base.css` directly.

## Best Practices for Dropshipping

1. **Single Product Focus**
   - Use Featured Product section on homepage
   - Add multiple Image with Text sections to tell your product story
   - Include Before/After comparison if applicable

2. **Build Trust**
   - Enable all trust badges
   - Add real customer testimonials
   - Display "As Seen In" logos if available

3. **Create Urgency**
   - Set up countdown timer for sales
   - Enable visitor counter
   - Show low stock warnings

4. **Capture Leads**
   - Configure exit intent popup
   - Add newsletter signup with discount incentive
   - Use announcement bar for promotions

5. **Optimize for Conversions**
   - Enable cart drawer for faster checkout
   - Set up upsells in cart
   - Use free shipping bar as incentive

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- iOS Safari
- Android Chrome

## Support

For theme support and customization requests, contact your development team.

## License

This theme is provided for use with your Shopify store. Do not redistribute.

---

**Version:** 1.0.0  
**Shopify:** 2.0 Theme Architecture  
**Last Updated:** January 2026
