# Error Handling

All API failures use a consistent JSON error body.

- 400: malformed request
- 401: invalid or missing authentication
- 403: authenticated but unauthorized
- 404: resource not found
- 409: state or uniqueness conflict
- 422: validation failure
- 429: rate limited
- 500: unexpected server failure
