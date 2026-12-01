# TravelCare Claims

A deliberately small travel-insurance back office, used as a demo app for
[withvibe](https://withvibe.dev). Three services, no build step, no framework:
a teammate can open it, ask for a change in plain language, and watch the
running app change.

```
web   nginx          static page + /api proxy
api   node:20        plain http + pg, no framework
db    postgres:16    schema and seed in db/init.sql
```

## Run it

```sh
docker compose up -d     # http://localhost:8080
```

The database seeds itself on first boot with four policies and eight claims
across the four statuses (pending, approved, paid, rejected).

## Where things live

| What | File |
| --- | --- |
| Table, stat cards, filters, all the UI | `web/index.html` |
| Endpoints and SQL | `api/server.js` |
| Schema and seed data | `db/init.sql` |
| Proxy from the page to the API | `web/nginx.conf` |

Everything a demo touches is in those four files, and none of them need a
build step, so a change shows up on refresh.

## Prompts that demo well

Each of these is a real change across a different layer, and each is visible
within seconds:

- "Add a Country filter next to the status filters."
- "Show the total payout in euros at the top, converted at 1 USD = 0.92 EUR."
- "Claims over €1,000 should need a second approval before they can be paid."
- "Add a rejection reason: ask for it when rejecting, and show it in the table."
- "Sort the table by amount, largest first."

The last one is the cheapest to run when you need a fast win. The third is the
one to run when someone asks whether the agent can touch business rules rather
than cosmetics.
