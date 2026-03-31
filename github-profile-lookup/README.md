# GitHub Profile Lookup | **README**

`#FrontendProject` &nbsp;|&nbsp; `React` &nbsp;|&nbsp; `Vite` &nbsp;|&nbsp; `GitHub REST API` &nbsp;|&nbsp; `AJAX` &nbsp;|&nbsp; `async/await` &nbsp;|&nbsp; `Fetch API` &nbsp;|&nbsp; `AWS S3` &nbsp;|&nbsp; `CloudFront` &nbsp;|&nbsp; `Route 53`

---

![github-profile-lookup-demo-image](./public/github-profile-lookup-demo-image.png)

## Overview

A React/Vite front-end project that queries the GitHub Users REST API and renders profile data into a glass-morphism card. Built as a deliberate JavaScript and AWS deployment refresher — the code is annotated to walk through every step of the request lifecycle: form event capture, `fetch()`, Promise resolution, JSON parsing, destructuring, and DOM injection via React state. Deployed to AWS using S3 + CloudFront OAC + Route 53 as a subdomain of an existing portfolio domain.

No backend. No database. One API call, three React components, fully deployed.

---

## What This Demonstrates

### JavaScript / AJAX Concepts

- **`submit` event over `click`.** The event listener is attached to the `<form>` element, not the button. This means both mouse-click and Enter-key trigger the search — attaching to `click` would silently break keyboard navigation.
- **`event.preventDefault()` stops the default form behaviour.** Without it, the browser would navigate to `?usernameInput=torvalds`, causing a full page reload. One line keeps us on the page and hands control to JavaScript.
- **`fetch()` only rejects on network failure — not HTTP errors.** A 404 "User not found" is still a successful fetch from the browser's perspective. `response.ok` (true for 200–299) must be checked manually before parsing — this is the most common beginner trap with the Fetch API.
- **`async/await` makes async code read synchronously.** Each `await` pauses execution at that line until the Promise resolves, without blocking the main thread. Under the hood it is still Promises — `async` is syntactic sugar.
- **`response.json()` is also asynchronous.** It reads and parses the response body stream. Both `fetch()` and `.json()` are awaited in sequence — skipping the second `await` is a common mistake that leaves you holding a Promise object instead of data.
- **Destructuring cherry-picks exactly what you need.** The GitHub API returns 30+ fields. One destructuring assignment pulls only the eight fields the card uses, discarding the rest — clean and explicit.
- **`try/catch` wraps the entire async block.** It handles both errors thrown manually (404, bad status) and errors thrown by the runtime (no internet, CORS failure) in one unified handler — no unhandled Promise rejections.
- **`textContent` over `innerHTML` for injected data.** Writing user-controlled data via `innerHTML` is an XSS vector. React's JSX text interpolation treats values as plain text — the browser never parses them as markup.

### React / Vite Concepts

- **Component-based architecture with clear separation of concerns.** The UI is split into three focused components — `SearchForm`, `StatusMessage`, and `ProfileCard` — each receiving only the props it needs. `App.jsx` is a thin orchestration layer.
- **Custom hook extracts all async logic.** `useGithubUser` owns the fetch lifecycle, state, and error handling. The components stay focused on rendering — they call `fetchUser()` and read back `userData` and `status`.
- **`useState` drives conditional rendering.** The card renders only when `userData` is not null — no manual DOM toggling, no `display: none` logic. State updates trigger re-renders automatically.
- **`SearchForm` owns its own input state.** `App` never sees what is being typed — only the submitted value. This is the correct props contract: the parent doesn't need intermediate keystroke state.
- **Vite asset hashing makes CloudFront caching safe.** Every JS and CSS bundle gets a content-based hash in its filename. When code changes, the filename changes — cached assets are never stale. Only `index.html` needs explicit CloudFront invalidation on redeploy.

### CSS Concepts

- **Glass morphism requires three ingredients together.** Semi-transparent `background` (low-alpha rgba) + `backdrop-filter: blur()` to frost whatever is behind the element + a subtle `border` to simulate light hitting frosted glass. Any one ingredient alone does not produce the effect.
- **CSS custom properties as design tokens.** All colours, blur values, and radii are declared as `--variables` in `:root`. One change cascades to every element that references it — the same pattern used in production design systems.
- **`animation: forwards` holds the final keyframe state.** Without it, the card would snap back to `opacity: 0` the moment the animation ended. `forwards` keeps the `to` values applied after completion. In React, the animation replays naturally each time the card mounts.

### AWS Deployment Concepts

- **S3 + CloudFront OAC enforces zero public bucket access.** The S3 bucket has all public access blocked. CloudFront is the only entity that can read from it, authenticated via OAC (Origin Access Control) using SigV4 request signing. The bucket policy `Condition` on `AWS:SourceArn` pins access to the specific distribution ID.
- **Wildcard ACM certificate covers all future subdomains.** A `*.jasonweimarstack1.com` certificate in `us-east-1` covers every subdomain project — no new certificate is needed for future deployments.
- **Subdomain deployment reuses the existing Route 53 hosted zone.** `github-lookup.jasonweimarstack1.com` is an A alias record in the existing zone — no additional hosted zone cost.
- **`PriceClass_100` limits CloudFront to US + Europe edge locations** — the lowest cost option, appropriate for a portfolio project.

---

## Architecture

```
Browser
  │
  └──▶ Route 53
         │  github-lookup.jasonweimarstack1.com → A alias record
         ▼
       CloudFront Distribution
         │  - OAC attached (signs requests to S3 with SigV4)
         │  - HTTPS only (ACM wildcard cert — us-east-1)
         │  - Default root object: index.html
         │  - Custom error: 403/404 → /index.html (React SPA requirement)
         │  - PriceClass_100: US + Europe edges only
         ▼
       S3 Bucket  (github-lookup.jasonweimarstack1.com — us-west-1)
         │  - Block all public access: ON
         │  - Bucket policy: allow CloudFront OAC only
         └  - Contents: Vite dist/ output (index.html + hashed assets/)
```

---

## Project Structure

```
github-profile-lookup/
├── public/
├── src/
│   ├── components/
│   │   ├── ProfileCard.jsx     ← renders user data card
│   │   ├── SearchForm.jsx      ← owns input state, fires onSearch callback
│   │   └── StatusMessage.jsx   ← displays loading / error / warn states
│   ├── hooks/
│   │   └── useGithubUser.js    ← fetch lifecycle, state, error handling
│   ├── App.jsx                 ← orchestration layer — wires hook to components
│   ├── index.css               ← global styles — glass morphism, layout, animation
│   └── main.jsx                ← React entry point
├── .env                        ← gitignored — AWS resource IDs and ARNs
├── .gitignore
├── index.html                  ← Vite root HTML — Google Fonts links
├── package.json
└── vite.config.js
```

### Separation of Concerns

| File                | Responsibility | Knows about                        |
| ------------------- | -------------- | ---------------------------------- |
| `App.jsx`           | Orchestration  | Hook state, component imports      |
| `SearchForm.jsx`    | Input + submit | Own input state, `onSearch` prop   |
| `StatusMessage.jsx` | Status display | `msg` and `type` props only        |
| `ProfileCard.jsx`   | Data rendering | `userData` prop only               |
| `useGithubUser.js`  | Fetch + state  | GitHub API, React state            |
| `index.css`         | Presentation   | Class names and element types only |

---

## API

**Endpoint used:**

```
GET https://api.github.com/users/{username}
```

**Fields cherry-picked from the response:**

| Field          | Used for                                      |
| -------------- | --------------------------------------------- |
| `avatar_url`   | Profile photo `src`                           |
| `name`         | Display name (falls back to `login` if null)  |
| `login`        | `@username` handle                            |
| `bio`          | Bio text (falls back to `'No bio provided.'`) |
| `public_repos` | Repos stat                                    |
| `followers`    | Followers stat                                |
| `following`    | Following stat                                |
| `html_url`     | "View on GitHub" link `href`                  |

**Rate limit:** 60 requests/hour per IP (unauthenticated). Add a GitHub personal access token as a `Bearer` header to raise this to 5,000/hour.

---

## The Request Lifecycle

```
1. Username submitted
       └─ SearchForm calls onSearch(inputVal.trim())
       └─ useGithubUser.fetchUser(username) runs

2. Guard clause
       └─ if (!username) → setStatus warn → return

3. GET request fires
       └─ await fetch(`https://api.github.com/users/${username}`)

4. Response validated
       └─ if (!response.ok) → throw new Error(...)

5. Response parsed
       └─ const data = await response.json()

6. Fields cherry-picked
       └─ const { avatar_url, name, login, bio, ... } = data

7. State updated
       └─ setUserData(data) → triggers re-render

8. Card renders
       └─ {userData && <ProfileCard userData={userData} />}
       └─ CSS fadeUp animation plays on mount
```

---

## Prerequisites

- Node.js ≥ 18
- AWS CLI configured with named profile
- Any modern browser (Chrome, Firefox, Safari, Edge)

---

## Local Development

```bash
# Clone the repo
git clone https://github.com/yourusername/github-profile-lookup.git
cd github-profile-lookup

# Install dependencies
npm install

# Start dev server
npm run dev
# → http://localhost:5173
```

Try these usernames to verify it's working: `torvalds`, `gaearon`, `addyosmani`

---

## Deployment

```bash
# Build production bundle
npm run build

# Sync to S3
aws s3 sync ./dist/ \
  s3://github-lookup.jasonweimarstack1.com/ \
  --profile lab-dev

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id ER8GILC829RWO \
  --paths "/*" \
  --profile lab-dev
```

**Live URL:** https://github-lookup.jasonweimarstack1.com

---

## Key Concepts Quick Reference

### Why `response.ok` must be checked manually

```js
// fetch() does NOT throw on 404, 403, 500, etc.
const response = await fetch(url); // always resolves if server responded

// You must check this yourself
if (!response.ok) {
  throw new Error(`HTTP error: ${response.status}`);
}

// Only NOW is it safe to parse
const data = await response.json();
```

### Why the custom hook keeps components clean

```js
// ❌ Without hook — component owns fetch logic
function App() {
  const [userData, setUserData] = useState(null);
  async function fetchUser() {
    /* 30 lines of fetch logic */
  }
  return <div>...</div>;
}

// ✅ With hook — component just reads state
function App() {
  const { userData, status, fetchUser } = useGithubUser();
  return <div>...</div>;
}
```

### Why `SearchForm` owns its own input state

```jsx
// App never needs to know what the user is typing —
// only the final submitted value matters to the parent.
// Lifting inputVal to App would be over-sharing state.

function SearchForm({ onSearch }) {
  const [inputVal, setInputVal] = useState(""); // local — not lifted
  function handleSubmit(e) {
    e.preventDefault();
    onSearch(inputVal.trim()); // only the result goes up
  }
}
```

### OAC bucket policy — why it's scoped to the distribution ARN

```json
"Condition": {
  "StringEquals": {
    "AWS:SourceArn": "arn:aws:cloudfront::148761680757:distribution/ER8GILC829RWO"
  }
}
```

> This pins S3 access to one specific CloudFront distribution. No other distribution — even in the same account — can read the bucket. Combined with `BlockPublicAcls: true`, the bucket is never reachable directly.

---

## Estimated Monthly Cost

| Service                  | Usage                          | Estimated cost    |
| ------------------------ | ------------------------------ | ----------------- |
| S3 storage + requests    | < 1 MB, low traffic            | < $0.01           |
| CloudFront               | First 1 TB free tier           | $0.00             |
| Route 53                 | Record in existing hosted zone | $0.00             |
| ACM wildcard certificate | Free                           | $0.00             |
| **Total**                |                                | **< $0.01/month** |

---

## Potential Next Steps

| Feature                                  | Concept introduced                                     |
| ---------------------------------------- | ------------------------------------------------------ |
| Loading spinner while fetch is in-flight | CSS animation + conditional render                     |
| Cache results in `localStorage`          | Web Storage API, avoiding redundant requests           |
| Authenticated requests via GitHub token  | `Authorization: Bearer` header, rate limit increase    |
| Fetch and list a user's repos            | Second API endpoint, dynamic list rendering            |
| Debounced live search (no submit needed) | `setTimeout` / `clearTimeout` pattern                  |
| GitHub Actions CI/CD pipeline            | Automated build + S3 sync + cache invalidation on push |

---

_Part of a frontend + AWS deployment series — React/Vite, vanilla CSS, annotated for learning. Deployed on AWS with S3 + CloudFront OAC + Route 53._
