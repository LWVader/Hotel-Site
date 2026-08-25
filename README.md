# 🌊 Tide & Haven

A modern, accessible, and fully responsive web platform for discovering and booking vacation rentals. Built with clean HTML5, modern CSS flexbox/grid layouts, and styled with a vibrant coastal theme (**Sunset Riviera** palette).

---

## 🚀 Features

* **Hero & Search Layout:** Dynamic, responsive header with a floating multi-parameter property search bar.
* **Property Grid:** Itemized cards with high-res thumbnails, badges (*Popular*, *New*, *Trending*), specification breakdown (beds, baths, guests, sq ft), and nightly pricing in USD.
* **Interactive Filters:** Compact filter sidebar featuring location search, date pickers, price range sliders ($20 - $500+), and properly aligned property-type checkboxes.
* **Streamlined Checkout Flow:** Multi-step booking review with itemized pricing, service fees, and automated total calculation displays.
* **Accessible FAQ Section:** Fully keyboard-navigable and screen-reader-friendly accordion using HTML native `<details>` and `<summary>` components.
* **Custom Branding & Theme:** Features a lightweight SVG logo icon, custom theme variables, and an accessible skip-link for quick keyboard navigation.

---

## 📁 Project Structure

```text
├── index.html              # Main homepage & hero search
├── properties.html         # Property listing grid with filter sidebar
├── faq.html                # Frequently Asked Questions accordion
├── checkout-step1.html     # Guest and date selection
├── checkout-step3.html     # Review booking & pricing breakdown
├── checkout-step4.html     # Payment confirmation
├── styles.css              # Global styles, layout systems, and themes
└── README.md               # Project documentation

🎨 Design Palette Token Hex / Value Description Primary Accent#DB2777Brand highlight & call-to-action buttons Teal Accent#0D9488Secondary buttons & interactive elements Dark Blue#0C4A6EMain headings & primary text Sky Blue#7DD3FC / #F0F9FFBorders & card background tint

⚙️ Quick Start Clone the repository: Bash git clone [https://github.com/your-username/tide-and-haven.git](https://github.com/your-username/tide-and-haven.git)
Open in browser: Open index.html directly in your web browser or use a live server extension (e.g., Live Server for VS Code).

♿ Accessibility Considerations Keyboard Navigation: Includes a hidden .skip-link focused at the top of the DOM for screen reader and keyboard accessibility.
 Form Alignment: Labels explicitly encapsulate checkbox controls and form fields to maximize clickable hit areas and standard screen reader association.
© 2026 Tide & Haven. Fully Accessible & Responsive Design.
