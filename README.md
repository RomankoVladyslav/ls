# QA Automation Test Task (Limestone Digital)

Three parts:

1. **Playwright + TypeScript framework**: UI checkout on [saucedemo](https://www.saucedemo.com/) and API checks on [jsonplaceholder](https://jsonplaceholder.typicode.com/).
2. **Postman collection** in [`/postman`](postman): users, then their posts, then a missing post.
3. **SQL** in [`/sql/queries.sql`](sql/queries.sql), written for the W3Schools Try-It database.

## Install and run

Requires Node.js 20+.

```bash
npm run setup                 # npm install + Playwright's Chromium
cp .env.example .env          # base URLs and credentials live here, not in code
```

| What | Command |
| --- | --- |
| Full suite (setup + UI + API) | `npm test` |
| UI only / API only | `npm run test:ui` / `npm run test:api` |
| Postman collection (newman) | `npm run test:postman` |
| A single file | `npx playwright test tests/api/posts.spec.ts` |
| A single test by name | `npx playwright test -g "standard_user"` |
| Type check | `npm run typecheck` |

## CI

CI runs on [CircleCI](https://circleci.com/). The config is [`.circleci/config.yml`](.circleci/config.yml). The Node jobs use the official Playwright Docker image (`mcr.microsoft.com/playwright:v1.65.2-noble`), so the browser matches the pinned Playwright version and no browser install step is needed.

```
prepare ─┬─ ui-tests
         ├─ api-tests
         └─ postman-tests
sql-lint            (independent)
```

| Job | What it does |
| --- | --- |
| `prepare` | checkout, `npm ci` (cache keyed on `package-lock.json`), type check, persists the project with `node_modules` to the workspace |
| `ui-tests` | `playwright test --project=ui` (the `setup` project runs first as a dependency) |
| `api-tests` | `playwright test --project=api` |
| `postman-tests` | the Postman collection through newman |
| `sql-lint` | `sqlfluff lint sql/` with the rules in `.sqlfluff`; the queries were checked by hand in the W3Schools editor, whose database exists only in the browser, so CI checks syntax and style only |

The test jobs run in parallel and a failure in one does not hide the others. Each test job writes JUnit XML to `reports/`, which CircleCI shows in the **Tests** tab. The Playwright HTML report and the JUnit files are kept as build **Artifacts**. Base URLs and credentials are not stored in the CircleCI config. They come from the CircleCI project's environment variables (**Project Settings → Environment Variables**), the same names as in `.env.example`:

| Variable | Value for this task |
| --- | --- |
| `UI_BASE_URL` | `https://www.saucedemo.com` |
| `API_BASE_URL` | `https://jsonplaceholder.typicode.com` |
| `SAUCE_STANDARD_USER` | `standard_user` |
| `SAUCE_PROBLEM_USER` | `problem_user` |
| `SAUCE_PASSWORD` | `secret_sauce` |

If one is missing, the run fails immediately with a message naming it (`config/env.ts` validates them).

To enable it, open CircleCI, go to **Projects**, choose **Set Up Project** for this repository, and select the existing `.circleci/config.yml`.

## Report

```bash
npm run report        # = npx playwright show-report
```

The HTML report is written to `playwright-report/`. Traces and screenshots are attached to failed tests.

## Project layout

```
config/            env.ts (validated .env), users.ts (test users + storageState paths)
src/ui/pages/      page objects; the only place that knows selectors
src/api/clients/   typed API clients; the only place that knows URLs and HTTP verbs
src/api/schemas/   zod schemas = API contracts
src/fixtures/      ui.fixtures.ts / api.fixtures.ts wire pages and clients into tests
src/data/          test data and builders
src/utils/         money parsing / arithmetic in integer cents
tests/setup/       auth.setup.ts: logs in each user once, saves storageState
tests/ui/          tests/api/
postman/           collection + environment (Part 2)
sql/               queries.sql (Part 3)
```

## Design decisions

- **Layers.** Tests read like scenarios. Selectors live in page objects, URLs in API clients, and configuration in `config/`. Fixtures connect them, so a test never calls `new Page()`, `page.locator()` or `request.get()`.
- **Auth.** A `setup` project logs in `standard_user` and `problem_user` once per run and saves a storageState for each. The `ui` project depends on it, and every test gets a fresh, already-logged-in context through the `userRole` option. Tests share no state and run fully in parallel. Setup runs on every run, and auth files are not cached between runs, because saucedemo's session cookie expires after ~10 minutes.
- **Checkout maths.** The test reads prices from the inventory page, not from constants. It computes item total, tax and total itself in integer cents to avoid float errors, and compares the results with the overview using soft assertions, so a single run reports every wrong number.
- **problem_user (known defect).** The same test runs for both users. For `problem_user` it is marked `test.fail()` with the defect description, so the report shows *expected to fail* and the reason. The run stays green while the bug exists. As soon as the bug is fixed, the test turns red ("expected to fail, but passed"), which forces someone to remove the marker. I chose not to use `test.skip` because it hides the defect and would never notice the fix.
- **Non-persisting POST.** The create contract is asserted fully: 201, body matches the schema, payload is echoed, a new id is returned. For read-back, the test asserts what the fake actually does, a 404. An annotation in the report explains why. If jsonplaceholder ever starts persisting, this test fails and tells us the assumption has changed. Expecting a 200 here would just be a permanently red test.
- **Contracts.** API contracts are zod schemas, which give runtime validation and TypeScript types from a single definition. Schemas are not `.strict()`, because a provider adding a field is a compatible change.
- **Deliberately skipped:** tags, data-driven login tests and the other optional extras, apart from CI, in favour of the core scenarios and this write-up. Only Chromium is used, since cross-browser runs add time without testing anything new here.
- **At 500 tests and 5 engineers:**
  - Split fixtures per domain and compose them with `mergeTests`.
  - Add `@smoke` and `@regression` tags and run smoke on every PR.
  - Shard in CI with a merged blob report.
  - Seed state through API or storage instead of clicking through the UI, and add a test data factory.
  - Generate API schemas from OpenAPI if one exists.
  - Add lint rules: no raw selectors in `tests/`, no `waitForTimeout`.
  - Add CODEOWNERS per area, and link each known defect to a ticket in its annotation.

## Part 2: Postman

Import `postman/aqa-test-task.postman_collection.json` and `postman/jsonplaceholder.postman_environment.json` into Postman, select the **JSONPlaceholder** environment and run the collection in order with the Collection Runner. Or run it from the CLI with `npm run test:postman`.

- **Shared logic at collection level.** Each request only declares what it expects in its pre-request script (`expectedStatus`, and `itemSchema` for array responses). The collection-level test script then does the common work: it asserts the status code, checks that the array is non-empty, and validates every item against the named JSON schema. The schemas are stored once, as collection variables (`schema_user`, `schema_post`). Key properties are `required`, strings have `minLength: 1`, and ids are integers `>= 1`. The collection pre-request script resets the expectations before every request, so a value can't leak from one request into the next.
- **Request-specific tests.**
  - Request 1 picks a random user and stores its id in the collection variable `userId`; the choice is logged.
  - Request 2 checks that every returned post has that `userId`.
  - Request 3 expects 404 with an empty JSON body.
- **Environment.** It holds `baseUrl` and `missingPostId` (999999, far above the 100 posts jsonplaceholder serves).
- **Negative check of the checks.** I also ran the collection against a local mock that returns a post with an empty `title`, and one with a foreign `userId`. Each case fails exactly the assertion it should.

## Part 3: SQL

`sql/queries.sql` contains both queries, with comments.

1. **Customers who used United Package.** The query joins Customers → Orders → Shippers → OrderDetails → Products and filters on `ShipperName`, not on the id. It groups by `CustomerID` and uses `COUNT(DISTINCT OrderID)`, because the join produces one row per order line. Value is `SUM(Quantity * Price)`, sorted descending. It returns 45 customers.
2. **Customers with orders who never used United Package.** It uses `EXISTS` (has an order) plus `NOT EXISTS` (no order shipped by United Package). That gives 29 customers, and 45 + 29 = 74, which is every customer with at least one order. Filtering with `ShipperName <> 'United Package'` would be wrong: it returns 61 customers, because it keeps everyone who also used another shipper.

## Assumptions

- The saucedemo tax rate is 8% of the item total, rounded to cents. It is treated as a business rule stored in `src/data/checkout.ts`, not as an observed value.
- The two checkout items are "Sauce Labs Backpack" and "Sauce Labs Bike Light". Their add-to-cart buttons work for `problem_user` too, so that user's failure comes from its checkout form defect (Last Name is not kept), not from item selection.
- "Validated against a schema" means one schema for the whole response, checked for users 1, 5 and 10.
- saucedemo credentials are public, so `.env.example` contains them. `.env` itself is git-ignored.
- Postman: "pick a user" is done randomly rather than hard-coding one id, so repeated runs cover different users. The run log shows which user was picked.
- SQL: `Products.Price` is used as the order-line price, because the sample schema has no per-order unit price.

## Status

All three parts are done, plus one optional extra: a CI workflow that publishes the reports. Other extras (tags, data-driven login tests, a pre-filled cart, a data factory) are deliberately skipped; see Design decisions.
