# CS55.13 Week 16 — Larder

Hybrid app built with Ionic, React, and Capacitor. It extends the Week 15 photo gallery and reads live JSON from the headless WordPress site at https://dev-cs-5513-week-11.pantheonsite.io/.

## What it does

- **Camera.** The Camera tab takes a photo with the device camera and keeps it on the phone (`@capacitor/camera`, filesystem, and preferences). In a desktop browser, the same button opens the camera UI from `@ionic/pwa-elements`.
- **Live CMS content.** Recipes, restaurants, and chefs are custom post types. Each one has four text fields plus a Photo image field. The app loads them from the WordPress REST API and falls back to the custom SQL routes from Week 14.

| Post type | Text fields | Image field | JSON |
| --- | --- | --- | --- |
| recipe | cuisine, prep time, servings, difficulty | photo | `/wp-json/wp/v2/recipe` and `/wp-json/twentytwentyone-child/v1/recipes` |
| restaurant | neighborhood, price, specialty, seating | photo | `/wp-json/wp/v2/restaurant` and `/wp-json/twentytwentyone-child/v1/restaurants` |
| chef | specialty, experience, origin, signature dish | photo | `/wp-json/wp/v2/chef` and `/wp-json/twentytwentyone-child/v1/chefs` |

Pull down on a list to fetch again.

The Photo field is registered in `_wordpress_php/twentytwentyone-child/functions.php`, which is the child theme running on the Pantheon dev environment. Each published entry stores an image in that field.

## Run it in the browser

```bash
cd photo-gallery
npm install
npm run dev
```

Open the URL Vite prints. Recipes is the first tab.

## Android

Android Studio is the place to compile and run the native app.

```bash
cd photo-gallery
npm run build
npx cap add android   # only the first time
npx cap sync android
npx cap open android
```

In Android Studio, wait for Gradle to finish, choose a device or emulator, and press Run. The Camera tab asks for the camera permission and opens the device camera.

`capacitor.config.ts` turns on CapacitorHttp so the WebView can call the WordPress JSON API.

## Checks

```bash
cd photo-gallery
npm run test:unit
npm run build
```
