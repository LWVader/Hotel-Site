# Tide & Haven

Tide & Haven is a responsive vacation-rental demo built with HTML, CSS, and browser JavaScript. Visitors can search sample properties, filter and sort results, save stays in their browser, and calculate a sample booking estimate. The contact and checkout flows run locally in the browser. The site has no live availability, reservation, email, or payment service.

## Run locally

Serve the repository over HTTP so the browser can load its JavaScript modules.

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) in a browser. There are no dependencies or build steps.

## Project files

- `index.html`, `properties.html`, and `property-detail.html` cover discovery and property details.
- `checkout-step1.html`, `checkout-step3.html`, and `checkout-step4.html` use the existing URLs for stay details, review, and demo confirmation.
- `catalog.js` contains the sample properties and nightly rates.
- `app.js` handles navigation, filtering, saved stays, and the demo forms.
- `styles.css` contains the shared coastal palette, layout, and controls.

## Photography

The photos illustrate property types in the sample catalog. They are from Unsplash and are served locally as WebP files.

| File                  | Source                                                                      |
| --------------------- | --------------------------------------------------------------------------- |
| `assets/villa.webp`   | [Villa](https://images.unsplash.com/photo-1613490493576-7fde63acd811)       |
| `assets/city.webp`    | [Apartment](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0)   |
| `assets/cabin.webp`   | [Cabin](https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8)       |
| `assets/sea.webp`     | [Living room](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c) |
| `assets/studio.webp`  | [Studio](https://images.unsplash.com/photo-1522708323590-d24dbb6b0267)      |
| `assets/house.webp`   | [House](https://images.unsplash.com/photo-1564013799919-ab600027ffc6)       |
| `assets/cottage.webp` | [Cottage](https://images.unsplash.com/photo-1518780664697-55e3ad937233)     |
| `assets/premium.webp` | [Bedroom](https://images.unsplash.com/photo-1505693416388-ac5ce068fe85)     |
