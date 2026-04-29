# Security: API Keys, Token Encryption, and httpOnly Cookies

**Decisions:** API keys and token decryption key are stored in **environment variables** (not database). Order Management Service is included alongside Identity, Membership, and Inventory.

---

## Current state

- **Proxy → backends:** No API keys. Proxy calls Identity, Membership, and Inventory (and will call Order Management Service) with only `Authorization` (Bearer JWT) and optionally `X-Feature-Token`. WebClientConfig adds auth from Reactor context.
- **Tokens:** Identity returns plain JWT in login/authorize/refresh response body. Proxy forwards as-is. UI stores `accessToken` and `refreshToken` in localStorage and sends them in `Authorization` and `Refresh-Token` headers.
- **Cookies:** Only `featureToken` is set via httpOnly cookie. GraphiqlAuthLoggingFilter reads `featureToken` from Cookie or `X-Feature-Token` and puts auth from `Authorization` header into Reactor context.
- **Order Management Service:** Backend at `KivuIMSOrderManagementService`, uses JWT (JwtAuthenticationFilter, SecurityConfig). No API key validation today. When the proxy adds order routes, it will call this service and must send the same security (API key + Bearer JWT).

---

## 1. API keys for microservices (SHA-256) — env variables

**Decision:** Store API keys in **environment variables** (proxy: plain key per service; each backend: SHA-256 hash of expected key).

**Goal:** Each microservice (Identity, Membership, Inventory, **Order Management Service**) accepts requests only from callers that send a valid API key in a header. Key is verified using SHA-256.

**Flow:**

- Caller (proxy) sends `X-API-Key: <plain-key>`.
- Each backend has env var `API_KEY_HASH` = SHA-256 hex of the expected key. On request, hash the incoming header value and compare; if missing or mismatch, return 401.

**Proxy:**

- Env vars: `IDENTITY_API_KEY`, `MEMBERSHIP_API_KEY`, `INVENTORY_API_KEY`, **`ORDER_API_KEY`** (plain).
- WebClientConfig (or per-service WebClient beans): add filter that sets `X-API-Key` with the correct value for the target (identity / membership / inventory / **order**). When order routes exist, the proxy’s WebClient for the order service must include this header.

**Backends (Identity, Membership, Inventory, Order Management Service):**

- Each has env var `API_KEY_HASH` (SHA-256 hex of the shared secret).
- New filter (first in chain): read `X-API-Key`, compute SHA-256 of value, compare with `API_KEY_HASH`. If missing or not equal, return 401. Exempt public paths (e.g. Identity: `/auth/login`, `/auth/refresh`, `/auth/password/forgot`, `/auth/password/reset`, `/oauth/token`).
- **Order Management Service** ([SecurityConfig](KivuIMSOrderManagementService/src/main/java/com/kivuims/ordermanagementservice/security/SecurityConfig.java)): add the same API-key filter before JWT filter; all `/api/orders/**` (and any other order endpoints) require valid API key + JWT.

**Key generation:** One strong random value per service; store SHA-256 hex in backend env; store plain value in proxy env.

---

## 2. Encrypt access token (UI ↔ proxy) — decrypt key in env

**Decision:** Token decryption key is in an **environment variable** in the proxy. Identity encrypts the JWT; proxy decrypts locally (no decrypt endpoint).

**Goal:** The value sent to the UI is not the raw JWT but an encrypted blob. Proxy decrypts when reading from cookie/header to get the real JWT for downstream calls.

**Implementation:**

- **Identity:** Env `TOKEN_ENCRYPTION_KEY` (e.g. 32-byte key for AES-256). After generating JWT in login/authorize/refresh, encrypt the JWT (e.g. AES-256-GCM); return encrypted string (e.g. base64) in response body / Set-Cookie. Do not return raw JWT to the client.
- **Proxy:** Env **`IDENTITY_TOKEN_ENCRYPTION_KEY`** (same key as Identity). Where the proxy reads the access token (GraphiqlAuthLoggingFilter / cookie or header), decrypt the value to get the JWT, then put the JWT in Reactor context as today. TokenHelper or a dedicated util can perform decryption.

---

## 3. accessToken and refreshToken in httpOnly secure cookies

Unchanged from original plan:

- Proxy sets `accessToken` and `refreshToken` via `Set-Cookie` (HttpOnly, Secure, SameSite=Strict) on login/authorize/refresh; does not return tokens in response body (or null for migration).
- GraphiqlAuthLoggingFilter reads `accessToken` and `refreshToken` from request cookies and puts them in Reactor context.
- Logout: clear cookies (Set-Cookie with Max-Age=0).
- UI: remove localStorage read/write for access and refresh tokens; stop sending Authorization and Refresh-Token headers; keep `credentials: "include"` so cookies are sent.

---

## Implementation order

1. **API keys** — Add API key filter to Identity, Membership, Inventory, **Order Management Service**; add env vars; add WebClient filter(s) in proxy for all four services (including **ORDER_API_KEY** when proxy has order client).
2. **httpOnly cookies** — Proxy set/read cookies; UI stop using localStorage and auth headers.
3. **Token encryption** — Identity encrypt before return; proxy decrypt when reading from cookie/header.

---

## Files to touch (summary)

| Area | Files |
|------|--------|
| API key (proxy) | WebClientConfig.java; application.properties / deployment (IDENTITY_API_KEY, MEMBERSHIP_API_KEY, INVENTORY_API_KEY, **ORDER_API_KEY**). Per-service WebClient beans or filter that adds the right key per target. |
| API key (Identity) | New ApiKeyAuthFilter; SecurityConfig (add filter, permit public paths). |
| API key (Membership) | Same pattern. |
| API key (Inventory) | Same pattern. |
| **API key (Order Management Service)** | **New ApiKeyAuthFilter in [KivuIMSOrderManagementService](KivuIMSOrderManagementService); add to [SecurityConfig](KivuIMSOrderManagementService/src/main/java/com/kivuims/ordermanagementservice/security/SecurityConfig.java) before JwtAuthenticationFilter.** |
| Encryption (Identity) | AuthService / AuthController: encrypt JWT before returning. |
| Encryption (proxy) | TokenHelper or new util to decrypt; GraphiqlAuthLoggingFilter decrypt before putting in context. |
| Cookies (proxy) | Interceptor to set accessToken/refreshToken cookies; GraphiqlAuthLoggingFilter read from Cookie; login/authorize/refresh write to holder; logout clear cookies. |
| Cookies (UI) | KivuFrontendCommon graphql/utils.ts (stop sending Authorization/Refresh-Token); useLogin, useAuthorize, useLogout (remove localStorage for tokens). |

---

## Env vars checklist

**Proxy:**  
`IDENTITY_API_KEY`, `MEMBERSHIP_API_KEY`, `INVENTORY_API_KEY`, **`ORDER_API_KEY`** (plain);  
`IDENTITY_TOKEN_ENCRYPTION_KEY` (same as Identity’s encryption key).

**Identity:**  
`API_KEY_HASH` (SHA-256 hex);  
`TOKEN_ENCRYPTION_KEY` (32-byte for AES).

**Membership:**  
`API_KEY_HASH`.

**Inventory:**  
`API_KEY_HASH`.

**Order Management Service:**  
`API_KEY_HASH`.
