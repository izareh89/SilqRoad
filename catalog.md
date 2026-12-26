# SilqRoad model catalog

GET [/models.json](/models.json) for a public, read-only snapshot. No authentication required.
The document includes snapshotDate (date of the local export source), verifiedAt (null until verified), availability, pricing, currency and perTokens.
Each models entry has an exact id, display name, provider, a reference ratio, silq rates and original comparison rates. Both sets are illustrative. No provider availability or production endpoint is implied.

The price for each of input, output, cacheRead and cacheWrite is in USD per 1,000,000 tokens. Null means unknown. Keep full precision. Do not treat unknown prices as free. A model's public HTML path is /models/{id}.html.

Use [/openapi.json](/openapi.json) for the read contract. If a static host returns a non-success status or non-JSON content, report the lookup failure. Never submit contact details or credentials to the catalog.
