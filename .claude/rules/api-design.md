# API Design Rules

Apply when creating or changing REST endpoints.

## URLs

- Use plural, lowercase, kebab-case nouns: `/api/v1/team-members`.
- Never put verbs in URLs. Filter with query params: `/orders?status=active`.
- Nest only for ownership: `/users/:id/orders`.
- Non-CRUD actions are a sub-path verb, used sparingly: `POST /orders/:id/cancel`.

## Methods and status codes

- GET reads, POST creates or triggers, PUT replaces fully, PATCH updates partially, DELETE removes.
- 200 for reads and updates with a body. 201 for creates, with a `Location` header. 204 for no body.
- 400 for malformed JSON. 422 for valid JSON with invalid data. 401 for missing or invalid auth. 403 for not allowed. 404 for not found. 409 for conflicts. 429 for rate limit.
- 500 for unexpected failures; never expose details. 503 includes `Retry-After`.
- Never return 200 with an error body. Never return 500 for validation errors.

## Responses

- Wrap success in `{ "data": ... }`. Lists add `meta` and `links`.
- Errors always use `{ "error": { "code", "message", "details": [{ "field", "message", "code" }] } }`.
- Never leak stack traces or SQL errors.
- Keep field naming (camelCase or snake_case) consistent with existing endpoints.

## Pagination

- Every list endpoint is paginated.
- Use cursor pagination for feeds, large datasets and public APIs: `?cursor=...&limit=20`, return `meta.has_next` and `meta.next_cursor`.
- Use offset pagination for admin screens, small datasets (<10K) and search: `?page=2&per_page=20`.

## Filtering and sorting

- Equality: `?status=active`. Comparison: `?price[gte]=10`. Multiple values: comma-separated.
- Sort with `?sort=-created_at,price` (`-` means descending).
- Search with `?q=`. Sparse fields with `?fields=id,name`.

## Auth

- Use `Authorization: Bearer <token>` for users and `X-API-Key` for server-to-server.
- Require authentication on every endpoint unless it is explicitly marked public.
- Check authorization separately: resource ownership, then role.

## Validation

- Validate all input with a schema (Zod, Pydantic, Bean Validation) before any logic.
- Return field-level details in the error response.

## Rate limiting

- Send `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` on every response.
- On exceed, return 429 with `Retry-After` and the standard error body.

## Versioning

- Use URL path versioning (`/api/v1/`). Start at v1 and add versions only when needed. Keep at most two active.
- New response fields, optional params and endpoints are non-breaking: no new version.
- Removing or renaming fields, changing types, URL structure or auth is breaking: new version.
- Deprecate with 6 months' notice for public APIs, a `Sunset` header, then `410 Gone`.

## Before shipping an endpoint

- Update the OpenAPI spec.
- Confirm naming, status codes, error format, pagination, auth and rate limiting follow the rules above.
