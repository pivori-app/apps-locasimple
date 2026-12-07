# Data flow and privacy status (prototype)

This file describes the actual client prototype only; it is not a final GDPR notice or legal assessment.

| Data | Why sent/stored | Destination / persistence | Current behavior |
|---|---|---|---|
| GPS coordinates after explicit browser permission | Nearby POI lookup and route calculation | Configured POI and routing endpoints; held in React memory for the session | No background tracking or app-side history. User is told before search that origin/radius/categories are sent to configured providers. |
| Typed addresses | Resolve origin, saved place or delivery stop and route | Configured geocoder and routing provider | Direct browser requests (provider CORS required). Avoid real sensitive addresses until provider terms/retention are assessed. |
| Search radius/category and candidate coordinates | Search OSM-compatible POIs and calculate routes | Configured POI provider, then configured routing profiles | No analytics or LLM request is implemented. |
| Lifestyle saved place labels/coordinates and delivery stops/statuses | Local workspace drafts and resumed work on this device | Browser `localStorage` | Not encrypted or synchronized by this app; shared-device users should remove drafts. Clearing browser data may erase them. |
| Navigation destination coordinates | User-requested external guidance | Selected external navigation URL after an explicit click | External provider may receive destination coordinates; destination route is recalculated there. |

No app backend, account identity, analytics SDK, ad tracker, cookies consent manager, server retention policy, access/erasure API, or secure cloud backup is connected. The product must not be commercially launched or described as GDPR-compliant on the basis of this prototype. Before production: select providers, review DPAs/retention/transfers, minimize/log-redact request data, add a real privacy notice and rights workflows, and test deletion/backup handling.
