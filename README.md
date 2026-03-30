# small-projects

A growing collection of shipped projects across front-end, back-end, AWS deployment, and full-stack — multiple languages, real infrastructure, production deployed.

---

## Projects

| #   | Project                                             | Stack                             | Live                                                  |
| --- | --------------------------------------------------- | --------------------------------- | ----------------------------------------------------- |
| 01  | [GitHub Profile Lookup](#01--github-profile-lookup) | React, Vite, GitHub REST API, AWS | [↗ Live](https://github-lookup.jasonweimarstack1.com) |

---

### 01 — GitHub Profile Lookup

A React/Vite app that queries the GitHub Users REST API and renders profile data — repos, followers, bio — into a glass-morphism card. Built as a deliberate refresher on `fetch()`, `async/await`, custom hooks, and component architecture. Deployed to AWS using S3 + CloudFront OAC + Route 53.

**Stack:** React · Vite · JavaScript · CSS · AWS S3 · CloudFront · ACM · Route 53

**Concepts:** Fetch API · Promise lifecycle · async/await · React hooks · component refactor · glass morphism · S3 + CloudFront OAC · wildcard ACM cert · DNS alias records

**[→ View Project](./github-profile-lookup)**

---

## Infrastructure

All projects that include AWS deployment follow the same core pattern:

```
S3 (private bucket)
  └── CloudFront (OAC — SigV4 signed requests)
        └── ACM wildcard cert (us-east-1)
              └── Route 53 subdomain (*.jasonweimarstack1.com)
```

Each deployed project lives at its own subdomain — no additional hosted zone cost.

---

## Structure

```
small-projects/
├── github-profile-lookup/    ← React/Vite + AWS
└── ...                       ← more projects coming
```

---

_Portfolio: [jasonweimarstack1.com](https://www.jasonweimarstack1.com)_
