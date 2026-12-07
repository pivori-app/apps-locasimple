# Lot 0 decisions and implementation boundary

- Target: responsive DOM web app (Vite, React, strict TypeScript); no conversion to native mobile.
- First increment focuses on discovery UI and route selection affordances.
- No provider, budget, commercial terms, traffic source, or legal identity has been approved. No purchase or subscription is made.
- LocaBot is deferred/hidden.
- Route-like colored strokes and place cards are static fixtures solely for visual prototyping. They are not geocoded results or routable paths. UI explicitly labels them as a demo.
- MapLibre GL JS is a dependency but no style URL is configured. Do not silently load public OSM tile or geocoding endpoints.
- The next blocking integration work is an authorized geocoder, POI provider and distinct car/bicycle/foot routing provider, plus verified external-navigation adapters. Each provider must document license, quota, coverage, attribution and date of review.
- App has no server/database/auth/OAuth/email/payment yet; don't imply accounts, persistence, payments, or data rights actions work.
