# MAN MODE — Free local background removal preview

This preview branch uses Hugging Face Transformers.js in the administrator's browser with the Xenova MODNet model. It does not call Leonardo, remove.bg, or another per-image background-removal API.

## Flow

1. The admin selects one product image.
2. The original image is uploaded to the existing `product-images` storage bucket.
3. The browser downloads/caches the inference runtime and model on first use, then runs background removal locally.
4. The transparent PNG is uploaded as the product's `rail_image_url`.
5. The storefront ON THE RAIL section prefers `rail_image_url` and falls back to `image_url` if no cutout exists.

## Cost and licensing notes

- There is no per-image inference API charge in this design. The browser downloads model/runtime files; bandwidth, storage, and hosting limits still apply.
- The Transformers.js library is Apache-2.0 and the Xenova/modnet model card declares Apache-2.0. Keep their notices/attributions with redistributed copies and re-check upstream terms before production release.
- MODNet is a portrait-matting model. Clothing-only images may produce imperfect edges; test real MAN MODE product photos on target phones before relying on it for all products.

## Preview-only

This branch is for testing. Do not merge to `main` or publish to the production domain until the admin upload, transparent PNG result, storage, and storefront rendering have been tested successfully.
