# Shared Juicescan activity links (2026-12-13)

Resources: /Users/jango/Documents/jb/v6/evm/AGENTS.md, /Users/jango/Documents/jb/v6/evm/workflow/ponytail/SKILL.md, /Users/jango/Documents/jb/v6/evm/docs/PLAN_REFINEMENT.md; local AGENTS.md, tasks/lessons.md.

- **Objective:** `/inspect/:chain/:project?activity=<chainId>:<txHash>` (Juicescan #192's row links) opens that row: humans go to `JUICESCAN_URL?activity=...#slug:id`, crawlers get the juicebox.money activity card and its title and byline.
- **System fit:** `src/share.ts` only. A malformed or repeated `activity` is dropped (the plain project link still works); `item` wins when both are given, as on juicebox.money.
- **Verification:** `test/share.test.ts` (valid passes through to redirect, metadata and card; invalid dropped); typecheck and `npm run check` against disposable PostgreSQL 16.

- [x] Accept, forward and render `activity`
- [x] Tests and full gate

# Center protocol-only cleanup

Shared resources: /Users/jango/Documents/jb/v6/evm/AGENTS.md, /Users/jango/Documents/jb/v6/evm/workflow/ponytail/SKILL.md and README.md, /Users/jango/Documents/jb/v6/evm/docs/PLAN_REFINEMENT.md, root tasks/lessons.md. Local AGENTS.md and mcp/AGENTS.md apply.

## Plan refinement
- **Objective:** Remove all Center account runtime, routes, workers and build dependencies, retaining protocol reads/preparation, intents, IPFS, RPC, MCP and independently authorized intent sponsorship. No account-history migration.
- **System fit:** Center prepares unsigned drafts and canonical evidence; Signa owns account approval/execution/recovery. Apps already use Signa except separate planned jbm/revnet/juicescan transitions. No live configuration, deployment, database deletion or merge.
- **Reuse and simplicity:** Reuse existing operation registry, catalog, read/indexer/omnichain services and quotas. Replace inherited MCP outcome checking with existing SDK ownership, delete account-only source rather than disable it.
- **Evidence and unknowns:** Current origin/main a49ab0a constructs accounts inside rest/runtime.ts. New handoff POST /api/v1/plans accepts operation,input,optional canonical at and returns data:RestPlanDraft. GET /catalog/operations returns data:operations metadata. Production availability unverified.
- **Verification:** Protocol route/API bounds, canonical evidence, safe preparation and removed account endpoints; typecheck/build, retained protocol/intent/sponsor/MCP tests and PostgreSQL integration. Remove fresh account migrations without dropping any existing live tables.
- **Resource budget:** Delegate independent API, build/docs, and SDK-verifier work with disjoint ownership. Keep main integration/pruning work bounded and retain meaningful existing coverage; replan on dependency incompatibility.

- [x] Separate protocol REST runtime and public API from account services.
- [x] Remove account source/build/migrations/tests/docs and use shared SDK evidence verifier.
- [x] Verify retained protocol, intent sponsor, MCP, PostgreSQL and production build.
- [x] Review exact diff and document results.

## Progress review
- Protocol-only runtime/public routes, build/docs, account code and fresh account migrations removed. Existing inert account migration records are tolerated without dropping live tables.
- Shared REST budget is PostgreSQL-backed 10,000 requests/minute; no proxy-peer or forwarded-header identity assumption. Independent intent sponsorship and its source/Anvil checks remain.
- Focused independent verification: 35 tests passed (release check harness, protocol RPC rejection, production monitor, Relayr source equivalence). New public API checks passed before SDK extraction; full service/MCP/build check awaits packed SDK and disposable PostgreSQL 16.
- SDK verifier replacement must be validated against the current Center baseline, including its newer omnichain/ERC20/metadata operation outcomes, not only older Signa behavior.

## SDK compatibility refinement
- The packed SDK advances Center from 3.5.2 to reviewed candidate 6.3.1: active buyback quote failures now refuse preparation. Preserve that safety behavior, update stale fixtures to provide successful quote data, and test explicit failures without relaxing economic minima.
- Refresh SDK development source references using the existing bounded snapshot owner; preserve all app snapshots and their provenance. The final released SDK version and dependency lock pin remain a release prerequisite.
- Restore exact locked dependencies after staging install drift, then overlay only the reviewed SDK artifact. Repeat full pinned Node 22, PostgreSQL 16 release check after these changes.

- Full gate at 64e0933: MCP 559/559, host typecheck, and 927/928 service tests passed; sole failure was the fresh-build subprocess reaching its existing 75 second timeout. Investigate measured build duration/diagnostics, retain a finite timeout, then repeat the gate. Independent review confirmed safe SDK error mapping and exact snapshot provenance; correcting one stale payment journey sentence before the next gate.

- Build investigation: real production build passed in 79.89 seconds, confirming the 75 second fixture deadline was too short under concurrent consumer checks. The fixture now reuses bounded release subprocess logging/cleanup with 180 second child and 210 second test limits; focused fixture passed in 67.05 seconds. Waiting for an exclusive service-check slot before repeating the full gate.
- Candidate validation uses exact locked dependencies with only the reviewed SDK package overlaid. SDK artifact SHA256: 5adece602aa42704a11b1be1883853f05609be5e7e6d7a63c7a1caa03e1ce8b0. Manifests still pin 3.5.2; publishing and pinning the intended SDK release is a prerequisite for clean deployment installation, not claimed by these local artifact checks.

## Final review
- Full release gate passed at clean revision `08d7323194f0fadbeb4746af3a4dc9d42d5822ee`, using Node 22.23.4, PostgreSQL 16 and two Vitest workers. All 559 MCP tests and 928 service tests passed with no skips; formatting, both typechecks, catalog checks and production build passed.
- Evidence: `.generated/checks/2026-11-11T18-26-23.252Z-27acd7ca/summary.json`. Start/end source fingerprint matched `d31c6eb8e3bacd219a3b6aa574cc43a98851330f5109b2e37146f118084493ff`; the source remained clean and unchanged throughout. The final clean-build fixture completed in 52.79 seconds.
- Independent reviews confirmed public request bounds/shared quotas, removal of account startup/routes, retained sponsor source/Anvil verification, safe SDK error mapping and source snapshot provenance. `git diff --check` passed. This final journal update changes no executable code.
- The review branch depends on https://github.com/Bananapus/juice-sdk-v4/pull/302. The final registry version and dependency locks must be updated after that SDK release; a clean install of the current manifest cannot resolve the new verifier export. Local packed-artifact proof does not claim registry-install or deployment readiness.
- No deployment, publication, merge or live database change was performed. The branch/PR workflow only tests and builds; the separate production workflow performs scheduled/manual health checks.

## Independent Node 26 compatibility evaluation
- Evaluated unchanged source `f07e44ca42e47f016c59ab018565ee400e4b2702` with the verified official Darwin arm64 Node 26.13.1 binary and bundled npm 11.20.0, the same reviewed SDK candidate/dependency tree, disposable PostgreSQL 16 and normal configured worker bounds. This was independent compatibility evidence, not a new SDK publication gate. No runtime pin, default, test or deadline changed.
- The complete run passed MCP formatting/types/catalog/build and all 559 MCP tests, plus the host typecheck and 927 of 928 service tests. The exhaustive synchronous indexer-filter test completed in 34.345 seconds and exceeded its existing 30-second limit; the run failed and did not reach its final standalone build stage. The clean-build fixture passed in 81.9 seconds. Preserve this failed aggregate result: `.generated/checks/2026-11-11T21-06-28.940Z-e5b40ec3/summary.json`.
- A focused rerun of that exact filter test passed in 11.25 seconds under its original 30-second limit (288 unrelated tests intentionally unselected). The existing production build then passed in 18.109 seconds using the release runner's unchanged 600-second bound. Focused log: `/private/tmp/center-node26-indexer-focused.log`; build evidence: `/private/tmp/center-node26-build-evidence/summary.json`.
- Full-run and standalone-build source snapshots were clean and unchanged, fingerprint `5fe1fe28cfc1034a2f3901c475f863edae640939f141ad67fb54aad562bd4404`. These results do not constitute a fully green single Node 26 run or Linux-container proof. Runtime pinning, production-container verification, and the actual published SDK registry pin/clean-install gate remain separate prerequisites.


## Published SDK dependency completion (2026-11-12)
## Plan refinement
- **Objective:** Make Center installable against the verified public core6.4.0 release, preserving protocol-only cleanup and leaving service deployment/main merge outside scope.
- **System fit:** SDK release commit7fce09a6c765c516ff3a67369e2c567bbb3b09aa and registry provenance establish the portable verifier owner. Exact manifest/registry locks and source references connect Center to that release; clean installation and the existing full gate verify the actual artifact before updating draftPR97. Signa identity/execution and existing app references are unaffected.
- **Reuse and simplicity:** Update only MCP's exact core pin, both npm-generated lockfiles, and the28SDK references using existing bounded source-snapshot/bundle functions. Preserve all72app references and feature data byte-for-byte. Reuse required service/MCP checks and production audits; no new package, runtime pin, test scaffolding or authority change.
- **Evidence and unknowns:** Fresh official npm metadata confirms6.4.0, gitHead7fce09a,1931entries and integrity sha512-iGx7zPPm9Y1I55R4Ef/FzvO1nC9XCIDwPt6s6FNKygq5AXax+yLXnV9tw0azGXfjCs4b58vykIHjqdUOq4Ybww==. Clean releasecheckout is /Users/jango/Documents/jb/v6/evm/.worktrees/signa-only-sdk-release. Current Center885cf6d is clean; both locks still3.5.2, nested installed SDK is the reviewed candidate. Host load7.13/7.96/10.28 permits one bounded gate; PostgreSQL16 is already running under the root-owned fixture, so do not reinitialize it.
- **Verification:** Inspect minimal generated lock diffs against official metadata, refresh SDK provenance only, perform clean root/MCP npmci with Node22.23.4/npm10.9.9, verify installed SDK bytes/integrity, commit and freeze source, run npm run check with disposable PostgreSQL16/Anvil and bounded workers, then both production audits. Require all1487existing cases and unchanged source fingerprints; preserve failures and original deadlines. Docker verification remains unavailable locally and must not be claimed.
- **Resource budget:** Root grants Center the exclusive install/full-check slot before Signa. One clean-install/full-gate sequence, targeted diagnosis only if a real failure appears. No unrelated process changes, broad consumer reruns or optional Node26 work. Update only Center's journal and draft branch after evidence is complete.
- [x] Update exact registry pin/locks and SDK-only source references.
- [x] Clean install and verify the published artifact.
- [x] Complete full required gate and both production audits on frozen source.
- [x] Record evidence and prepare the reviewed draftPR97 update.

### Published dependency and source verification
- Both npm-generated locks resolve exact core6.4.0 with the independently verified official integrity. npm10.9.9 dropped libc metadata for10unchanged packages perlock; their exact existing metadata was retained, and every non-SDK package entry remains identical. No unrelated version or graph changes.
- Root clean npmci installed209packages and MCP clean npmci installed166packages, both with ignore-scripts and Node22.23.4/npm10.9.9. Both installed SDK directories match all1931regular files of the verified published tarball, without extra files. Evidence: /private/tmp/center-published-sdk-install-verification.json.
- Refreshed28SDK references to clean publication commit7fce09a; all72app references and feature data are unchanged. Bundle5682767371e95ee0443dce848971b0ed29ea21655b253e6a3a691f52cbce1bb4. Independent read-only review found no actionable issues and git diff --check passed.

- Both production audits passed the required high-severity threshold. MCP reports0vulnerabilities; root reports one moderate @hono/node-server serveStatic advisory (GHSA-rmxm-3fg6-px4f) in the unchanged dependency. Center imports getRequestListener, with no serveStatic use in src/scripts. No claim of an advisory-free entire graph or unrelated major-version upgrade.

### Published SDK final review
- Full required gate passed on clean source f7ec3ae0156e7f16d285a5ca90f7045fc6bf3094 with Node22.23.4/npm10.9.9 and the actual registry-installed core6.4.0:559MCPtests plus928service tests,1487total, zero skips. Formatting, both typechecks, catalog verification, fresh-build fixture and final production build passed. The normal configured worker bounds and every existing test/operation deadline were unchanged.
- Observation .generated/checks/2026-11-12T04-05-03.118Z-66f15bdd/summary.json spans82.9seconds. Start/end source fingerprints are identical:6e7d98e312d5bea559d34fac4875adc52426a3d026bedcd483512afed3e26167; source remained clean. Full log /private/tmp/center-published-sdk-full-check.log.
- The published dependency prerequisite is now satisfied, including exact locks, clean installation, both1931-file installed artifact comparisons and28clean SDK source references. Both production audits passed their required high threshold; the one unchanged moderate root advisory remains disclosed above.
- Independent small-diff review found no actionable issues. Current remote main remains a49ab0a and draftPR97 is mergeable. This journal update changes no executable source. Updating the existing draft branch/description triggers its normal CI, including Linux Dockerbuild; local evidence does not claim that separate container check.
- Existing Node22.23.4 runtime pin remains unchanged. A patched runtime and its deployment verification remain prerequisites before production. No service main merge, deployment or live database change was performed.


## Upgrade Center to Node 26.13.1 (2026-11-12)
## Plan refinement
- **Objective:** Apply the user's requested Node 26.13.1 runtime upgrade to Center's integrated and standalone MCP build paths, CI, production health workflow and active setup guidance; prepare a verified PR without merging or changing hosting.
- **System fit:** Current main 3bc1908 contains the merged protocol-only cleanup and published SDK 6.4.0 dependency. The official security release and verified Docker index establish the runtime inputs; exact CI/build pins and service engine/preflight floors enforce them; clean installs and the existing complete gates verify compatibility before the coordinator handles merge and hosting. Account authority and protocol behavior remain unchanged.
- **Reuse and simplicity:** Add one root .nvmrc used by both root workflows, retain the existing standalone MCP workflow with its exact version, and reuse one pinned base stage within each Dockerfile. Raise only the owning private package engine metadata and existing release runtime guard to 26.13.1; preserve all dependency versions, integrity values, tests and deadlines. No independently pinned npm release or new npm assertion exists or is needed; use the runtime's bundled npm 11.20.0.
- **Evidence and unknowns:** Fresh main and an empty worktree are verified. Official Node release notes identify 26.13.1 as a security release. Docker registry SHA256 verification at 12:12 UTC confirms the multiarch bookworm-slim index 5df79989ed685e09f0a98019db4cebfb22fb9df1a53c0161664a011f7ff6b0f1 with Linux amd64, arm64 and ppc64le. Temporary verified Node reports 26.13.1 and bundled npm 11.20.0. The previous optional Node 26 assessment was incomplete; this task requires fresh complete evidence.
- **Verification:** Review every active runtime pin and engine metadata change; extend the existing guard check to reject 26.13.0 and accept 26.13.1 without weakening coverage. Clean-install both unchanged dependency graphs, run the normal full service/MCP gate with PostgreSQL 16 and Anvil on frozen source, and run both production audits. Normal GitHub CI must pass including Linux Docker build; verify the standalone MCP image separately through the existing Docker build capability when available. Do not infer deployed runtime behavior from a successful build.
- **Resource budget:** Center has the first exclusive local heavy-check slot; coordinate fixture startup and completion with root, then release the slot to Signa. Start only the existing stopped owned PostgreSQL cluster, never initialize or alter unrelated services. Use existing tests and gates, one bounded full run, no unrelated lock regeneration or runtime-global changes. Only this repository's journal is writable by this agent.
- [x] Update active runtime pins, engine floor and setup guidance.
- [x] Verify clean Node 26.13.1 installs and full required checks on frozen source.
- [x] Review and open the concrete runtime PR; monitor required CI before merge.

### Runtime update prepared
- Both Docker build contexts use the freshly verified multiarch Node 26.13.1 bookworm-slim digest, with one reused base stage per Dockerfile. Root CI builds both images. Root workflows read .nvmrc; the standalone MCP workflow is explicitly pinned. No npm override/assertion was introduced.
- Clean installs under the official temporary Node 26.13.1 distribution and bundled npm 11.20.0 completed: 209 root packages and 166 MCP packages. Lock comparison proves only the owning engine metadata changed; all dependency versions and integrity entries are unchanged. Evidence: /private/tmp/center-node26131-lock-inventory.json.
- Existing runtime guard coverage now includes the security-patch boundary and preserves missing-database refusal. Active setup docs use the requested runtime; prior verification reports remain historical evidence. Independent read-only review found no actionable issues, and git diff --check passed.
- The existing owned PostgreSQL 16 cluster was started with its unchanged local configuration on port 56416 for the coordinator-granted exclusive Center check slot. No cluster initialization or unrelated service change occurred.

### Node 26.13.1 verification review
- Full local gate passed on clean source 6f7ca211ece1f566fd3cf45ef01cde1f6dc97850, Node 26.13.1 and bundled npm 11.20.0: 559 MCP tests plus 928 service tests, 1,487 total, zero skips. Formatting, both typechecks, catalog verification, the fresh-build fixture and final production build passed with all original deadlines and worker bounds.
- Observation .generated/checks/2026-11-12T12-18-08.691Z-e93154fa/summary.json records 168.2 seconds and identical clean source fingerprints: 2937d4489e08bd54bf0cb07e9605d5ff055c87f30a7ebb45d55b12084ad8f9c1. Log: /private/tmp/center-node26131-full-check.log. The host had high unrelated load, but the complete run passed; no timing failure or partial run is being counted as success.
- Draft runtime PR: https://github.com/mejango/jbcenter/pull/98. This final journal commit changes no executable source. Its required GitHub CI verifies clean Linux installs, the full gate, both production audits and both changed Docker build contexts. Record terminal CI evidence in the PR description without another journal-only push.
- The local heavy-check slot is released. The owned PostgreSQL fixture remains available for the coordinator's subsequent checks. No main merge, hosting change or deployment occurred in this task.

## Make the home page a flat router (2026-11-12)
## Plan refinement
- **Objective:** jango wants juicebox.center to be the first link for any user, developer or agent question: few words, little content of its own, fast routing. Success: every destination is visible as one "need, destination" row without clicking through question cards, at phone and desktop widths, and agents get the same index as text.
- **System fit:** `src/directory.ts` stays the one owner of destinations. `src/homepage.ts` renders it as HTML, `src/llms.ts` renders the same sections as `/llms.txt`, and `/` answers `Accept: text/markdown` with that index. The question maps (`journeyGraph.ts`, `directoryClient.ts`, on-demand map files, their tests and build minification) are removed. API, MCP, IPFS, RPC and `/inspect` behavior are unaffected.
- **Reuse and simplicity:** Reuse the existing verified URLs, palette, hashed asset serving and CSP. Native anchors, CSS columns and `<details>`; no script. Inline RPC, IPFS and pinning manuals leave the page because the README sections they link already hold them. Net deletion.
- **Evidence and unknowns:** Live page screenshots (2,399px desktop, 4,124px phone, three clicks through question cards to reach an app, directory collapsed at the bottom). Old `#view/node` fragments will land at the top of the page; two references exist elsewhere in the workspace. Whether jango wants the maps kept is a preference, so this stays a PR until approved.
- **Verification:** New directory test (unique ids, valid URLs, no middots, unfinished tools only in their section, llms lists every destination), updated app, page-weight, asset-cache and build tests, `npm run check`, a one-time HTTP check of every destination, and screenshots at 1280 and 390.
- **Resource budget:** One worktree, one PR, one full check run. Replan if the release gate needs services that are unavailable locally.
- [x] Reshape `directory.ts` into sections and render the flat page
- [x] Generate `/llms.txt` from the same sections; markdown on `/` by Accept
- [x] Remove the journey maps, client script and their build and test hooks
- [x] Tests, link check, screenshots, README section

### Review
- `/` is one script-free page: six sections of "need, destination" rows, unfinished tools, then repositories. Desktop height 2,399px to 1,994px with every link visible; first-view weight 14.5 KiB to 4.6 KiB gzip (ceiling lowered to 5 KiB).
- `/llms.txt` and `Accept: text/markdown` on `/` come from the same list. Net deletion of the question maps, their client script, on-demand files and tests.
- Checked locally: typecheck, directory, app, page-weight and asset-cache tests (Node 26.13.0, so the full release gate is left to CI on the PR). All 77 destinations requested once: 75 answer 200.
- Found, not caused by this change: the Juicescan address on eth.sucks returns a Cloudflare worker exception, so /inspect redirects land on an error, and eth.shop closes the TLS connection. Both are live today.
- Old view/node fragments now land at the top of the page. juicebox.money and revnet.money each link /#apps/juicescan from their llms.txt.

## Documentation copy rewrite, part A: REST guides and /api page (2026-11-12)
## Plan refinement
- **Objective:** Apply the audit decisions jango accepted ("all recommended") to the REST surface: one safety statement per document, agent guide and journeys cut to unique content, account-era glossary rows removed, one name per document (Quickstart, API guide, Endpoint reference). Success: each guide says each fact once and a reader can act from the first screen.
- **System fit:** Copy only. `docs/rest/*.md` stay the source the guide pages render, `src/rest/docs/page.ts` stays the `/api` template. Routes, schemas and responses are unchanged. README, intents, contracts/indexer/omnichain and MCP copy follow in their own PRs.
- **Reuse and simplicity:** No new files or structure. Rules come from the existing copy canon and the three audit reports. Net deletion.
- **Evidence and unknowns:** Audit reports counted the safety statement about twenty times across REST docs and found session, guard, relay, bundler and paymaster rows describing removed Center accounts. Each rewritten claim is checked against the route or the original sentence; nothing new is asserted.
- **Verification:** Typecheck, full vitest run (page-weight ceilings, docs browser test), anchor grep for renamed headings and removed glossary ids, rendered `/api` and guide screenshots.
- **Resource budget:** One PR, one CI run. Merge only on jango's word.
- [x] Agent guide and journeys rewritten
- [x] `/api` page hero, cards, glossary and nav
- [x] Quickstart, API guide and transactions tightened
- [x] Render check, PR

## Documentation copy rewrite, part B: README as the front page (2026-11-12)
## Plan refinement
- **Objective:** Accepted audit decision 2: the README answers "what is this and where do I go" on its first screen, keeps RPC and IPFS usage, and leaves configuration to the operations guide.
- **System fit:** Copy only. The home page links `#read-ethereum-rpc` and `#pin-and-read-ipfs-content`, and the MCP README links `#run-it`, so those headings stay. The intent sections go because the intents guide already documents every one of those routes.
- **Reuse and simplicity:** Configuration, origin lists, MCP hosting, IPFS cache and RPC internals move verbatim into `docs/rest/PRODUCTION_OPERATIONS.md`; nothing is rewritten in the move.
- **Evidence and unknowns:** Each intent route in the old README appears in the intents guide (checked by grep, 2 to 16 mentions each). The bundled MCP knowledge file still holds an older README and is refreshed separately.
- **Verification:** Full vitest run, anchor check for the three linked headings, link check on moved text.
- **Resource budget:** One PR, one CI run. Merge only on jango's word.
- [x] README rewritten around a "where to go" table
- [x] Configuration and internals moved to the operations guide

## Documentation copy rewrite, part C: intents guide (2026-11-12)
## Plan refinement
- **Objective:** Accepted audit decision 3: the intents guide states each rule once. The one-sender rule, the signing guard, the Ethereum relay rule and the failed-row rule each have one home that other sections link.
- **System fit:** Copy only. Routes, limits and status codes are unchanged, and the anchors other docs link (`#sponsored-deploy`, `#setup-calls`, `#relay-a-chain-the-payer-sends`) stay.
- **Reuse and simplicity:** Sponsor worker internals move verbatim to the operations guide. Deploy row states become one table. "Common mistakes" goes except the start-time note, which nothing else states.
- **Evidence and unknowns:** Dated production limits (2026-09-21) are removed because they cannot be confirmed today; the guide says production can set limits above the defaults.
- **Verification:** Full vitest run, in-page anchor check, seam read of every edited section.
- **Resource budget:** One PR, one CI run. Merge only on jango's word.
- [x] Rules deduplicated to one home each
- [x] Sponsor internals moved to operations

## Documentation copy rewrite, part D: contract, indexer and omnichain guides (2026-11-12)
## Plan refinement
- **Objective:** Accepted audit decision 4: the three read guides show the routes an API user calls, with curl, parameters and what the result does and does not prove. Service internals leave the published guides.
- **System fit:** Copy only. The guides keep their file names and published slugs. Internals move verbatim to `docs/rest/MAINTAINERS.md`, which the site does not publish.
- **Reuse and simplicity:** Parameters come from the route handlers in `src/rest/app.ts`; the contract read example is a real production response. No new structure beyond the one maintainer file.
- **Evidence and unknowns:** `/protocol/read` was run live. The indexer and bendystraw omnichain routes accepted the documented parameters but production returned `INDEXER_UPSTREAM_HTTP_ERROR` for every indexer read, so those examples are checked against the handlers, not a live response.
- **Verification:** Full vitest run, inbound anchor grep (none), parameter lists compared with the handlers.
- **Resource budget:** One PR, one CI run. Merge only on jango's word.
- [x] Three guides rewritten around routes
- [x] Internals moved to the maintainer file
- [x] Tests and anchors checked

## Plan refinement
- **Objective:** Let a site with no fixed origin (Juicescan on IPFS gateways) pin project metadata JSON and images through Center, as jango ruled on 2026-11-13: accept with an IP budget.
- **System fit:** The RPC gateway already admits any origin as client public:<ip> under its own budgets. Small pins join that lane. Media, intents and search stay first-party.
- **Reuse and simplicity:** Same gate branch, same CORS branch and the same fixed-window limiter. One new constant: a shared pin:public bucket of 50 per 10 minutes, so public pins cannot spend the trusted sites' bucket.
- **Evidence and unknowns:** The client IP comes from x-real-ip or x-forwarded-for; whether Railway's edge overwrites both was not verified here, same as for public RPC.
- **Verification:** test/ipfs.test.ts covers the public preflight, per-IP limit, the shared public bucket, untouched pin:site, an originless image pin and media refusal. Full vitest and typecheck pass.
- **Resource budget:** One small diff in src/app.ts plus tests and the README line.

- [x] Admit /v1/pins/json and /v1/pins/file from any origin as public:<ip>.
- [x] Separate shared bucket and CORS for those two routes.
- [x] Tests and README.


## 2026-11-13: Trusted-site Safe API through Center

## Plan refinement
- **Objective:** Center keeps SAFE_API_KEY server-side and proxies Safe Transaction Service requests from its existing trusted sites; revnet and juicebox.money use the proxy, eliminating browser-key setup. Success includes authenticated upstream calls, exact response/status propagation and no key exposure.
- **System fit:** Existing Center /v1 origin policy and Store budgets govern the new narrow proxy; SDK owns Safe endpoint selection and retry behavior; both client roots opt into their existing Center environment. Signing, Safe hash verification and execution stay in existing owners. Deployment/key configuration are separate from tested local code; user supplies key via server environment.
- **Reuse and simplicity:** Reuse fixed Safe chain prefixes and existing origin/rate-limit/body/fetch patterns. Add a narrow SDK configuration point rather than app-local Safe transports or persisted localStorage mutations. No arbitrary target URLs, no new dependency, no server-side transaction signing.
- **Evidence and unknowns:** Current origin/main Center f6b033b and SDK641e385 are newer than dirty local checkouts; use isolated worktrees. Installed SDK requests directly and retries monthly429. Safe API docs confirm bearer auth and account quotas. Center trusts exact configured origins; origin checks are browser policy, not cryptographic caller authentication, so shared/per-client limits remain necessary.
- **Verification:** Proxy tests cover allowed/denied origins, endpoint/method/path validation, credential forwarding and non-disclosure, redirects, upstream errors, size/time limits and budgets. SDK tests cover opt-in routing, preserved default/custom routes and monthly-quota no-retry. Run relevant checks and both full client suites before any proposed push; no publishing or main pushes without approval.
- **Resource budget:** Delegate Center implementation and SDK implementation separately after this plan gate; parent integrates paired clients and reviews boundaries. Reuse dependencies only with matching lockfiles; serialize heavy gates. Replan on missing auth/hosting capability rather than broadening proxy access or exposing the key.

- [x] Implement and test bounded Center Safe proxy.
- [ ] Implement SDK opt-in routing and quota retry handling.
- [ ] Integrate revnet and juicebox.money together, verify with candidate SDK.
- [ ] Review changes and document exact deployment/key activation steps and outstanding authorization.

### Center implementation review, 2026-11-14
- Implemented /v1/safe/:prefix/api/v1/... for the six SDK endpoint forms, with existing trusted-origin rules, separate per-caller and shared SQL budgets, optional server-only SAFE_API_KEY, fixed upstream, redirect refusal, cancellation/timeouts and bounded request/response bodies. Exact signed request text and JSON/status responses are retained; only allowlisted quota headers pass back, with credential redaction on upstream echoes.
- Extracted boundedText from the existing RPC reader before adding Safe use; all37 RPC regressions passed before implementation. Focused proxy/RPC/app checks then passed96 tests, including chunked POST bodyLimit integration.
- Full required npm run check passed on Node26.13.1 and a dedicated PostgreSQL16 database: MCP559 tests across28 files, service903 tests across44 files, MCP formatting/types/build/catalog, Center types and production build. Evidence: .generated/checks/2026-11-14T03-03-57.155Z-268fdfb0/summary.json; full log /tmp/center-safe-api-check.log.
- First full attempt found the copied dependency tree missing the MCP-local SDK fixture path. Restored MCP dependencies using npm ci --prefix mcp --ignore-scripts --offline from its exact lock, then reran the entire gate successfully. No manifest or lock changes.
- After the full gate, closed a pre-existing missing README code fence so the added Safe section renders as a heading, and validated rendering; remaining changes afterward are this task journal. No pushes, commits or deployment performed by this agent.

## 2026-11-14: Integrate public pins main into Safe proxy PR111

## Plan refinement
- **Objective:** Resolve PR111 merge conflict with origin/main f059c0e while retaining public JSON/image pins and trusted-only Safe access.
- **System fit:** Both changes share Center origin/CORS/budget middleware; preserve their independent path predicates and quota buckets, with no broader Safe authority.
- **Reuse and simplicity:** Merge main without rebasing, combine existing clauses, and reuse both suites rather than duplicate policy helpers.
- **Evidence and unknowns:** Reviewed main's publicPinPath additions and independent pin:public budget. User authorized merge/release; this delegated task only commits/pushes the branch, parent handles PR merge after CI.
- **Verification:** Focused app/Safe/RPC tests plus full required Center check on Node26.13.1 and dedicated PostgreSQL16, because common middleware changes.
- **Resource budget:** One merge resolution and serialized full gate; no deployment or production-state changes from this agent.

- [x] Merge main and resolve middleware while preserving both policies.
- [x] Verify merge resolution; authorized branch push follows the merge commit.

### Public-pin merge review
- Merged origin/main f059c0e without rebasing. app.ts combined cleanly and was reviewed: only read RPC and exact JSON/image pin routes admit public origins; Safe remains trusted-only with independent budgets. Resolved the task-journal conflict by preserving both records. Added an explicit IPFS-origin Safe refusal assertion.
- Focused app/IPFS/Safe/RPC tests passed132; server tests required local-listener escalation. Full required gate then passed on Node26.13.1/PG16: MCP559 tests and service905 tests, all types/build/catalog checks. Evidence .generated/checks/2026-11-14T03-22-46.040Z-b20c92d3/summary.json; log /tmp/center-safe-api-merge-check.log.
- Parent requested a separate combined SDK307+308 candidate compatibility run before release. This merge gate uses the currently locked core6.4.0; candidate evidence will be reported separately. Parent retains responsibility for PR merge after CI.

## Center and Juicescan sharing
## Plan refinement
- **Objective:** Give Center and Juicescan distinctive, readable share artwork and expose chain-local project previews at stable explorer links while people reach the published IPFS application.
- **System fit:** Center owns the HTTP routes and release pointer. The Juicebox project renderer supplies the Juicescan PNG and matching metadata with chain-local IPFS resolution. Center’s configured Bendystraw adapter provides a fallback. The static explorer links back to Center.
- **Reuse and simplicity:** Reuse the release URL, validated chain list, indexer and fixed-origin media renderer. Serve static raster home cards and use a branded fallback when data or images cannot be read. Keep browser and preview responses distinct in caches.
- **Evidence and unknowns:** Today the homepage has no share metadata and inspect redirects even for link bots; the IPFS gateway sometimes refuses crawlers. Validate the new destination before advancing the current pinned release.
- **Verification:** Inspect the actual full-size and thumbnail PNGs. Test browser and representative link-bot requests, numeric and slug chains, invalid input, escaped and missing project text, upstream failures, fixed image type, server build, and deployed responses.
- **Resource budget:** Reuse one media renderer with bounded fixed-origin requests and existing SDK identity reads. Generate the two static assets once. Metadata and PNG each have an eight-request concurrency cap. Project lookups use a three-second deadline across both sources. No user wallets or protocol writes.
- [x] Reviewed full-size and thumbnail artwork, crawler and browser route behavior, and the Banny Network preview. Focused homepage, application, share and size tests passed.
- [x] Verified that Filebase and Pinata pinned the merged Juicescan release 48391e8 and made its stable explorer route the directory destination.

### Share release review

The directory and chat-enabled homepage transfer 4,727 and 5,234 gzip bytes respectively. Browser navigation stays separate from the bot response through the User-Agent cache key. Production smoke checks use the exact Base project name, image signature and new IPFS destination.

## Explorer preview cache isolation

## Plan refinement
- **Objective:** The same explorer URL must open the pinned application for browsers and return preview metadata for link crawlers, whichever requests it first.
- **System fit:** Center chooses the response using the user agent. Railway served a cached browser redirect to Twitterbot despite Vary. Control storage at Center’s two negotiated routes.
- **Reuse and simplicity:** Keep Vary and enforce private, no-store on redirects, rich previews and fallback previews with the existing shared cache directive. Keep independent PNG caches.
- **Evidence and unknowns:** Production returned a cached 302 for subsequent Twitterbot requests on the bare explorer, chain slug and numeric project URLs. The previous response lifetime was 300 seconds.
- **Verification:** Assert cache headers and status in Hono tests, run required release checks, then repeatedly alternate browser, Twitterbot, Slack and Discord requests on unchanged public paths after old caches expire.
- **Resource budget:** Single directive change and removal of the fallback lifetime override. Use the existing route tests and reuse production smoke checks.
- [x] Focused regression tests cover private redirects, normal and fallback crawler pages, and public image responses.

### Cache fix review

All seven share tests passed. The release gate and post-merge checks alternate clients on the same URL through the actual CDN.

# Juicescan item share links

## Plan refinement

- **Objective:** Share an individual Juicescan shop item through the public inspect URL with a matching item preview and click-through destination.
- **System fit:** Center owns crawler detection and browser redirects. Juicebox renders trusted item text and images. Juicescan owns item discovery, payment and settlement.
- **Reuse and simplicity:** Extend the existing inspect routes and bounded project renderer lookup with the validated hook and tier identity. Preserve existing project links and fallbacks.
- **Evidence and unknowns:** Origin/main d79585e scopes current previews to projects. Juicescan and the Juicebox renderer are independently updated to understand the same tuple. Resolution may fail if the item or its metadata is unavailable.
- **Verification:** Exercise humans, bots, canonical links, PNG upstream selection, malformed IDs and upstream fallback using the share route suite. Check TypeScript and inspect the diff.
- **Resource budget:** Reuse the checked dependency locks and scope initial verification to the changed routes. Coordinate the two client interfaces directly.

- [x] Preserve item identity in browser links and social previews.
- [x] Verify valid, unavailable and malformed item links against the established route behavior.

## Review

On Node 26.13.1 all 57 share and app route tests passed, including cases for exact item PNG and JSON routing, canonical URLs, immediate human navigation, missing metadata and malformed keys. TypeScript, production build and diff checks passed. Release sequencing requires publishing the Juicescan build, updating the verified directory CID and deploying the matching Juicebox renderer and Center routes.

## Plan refinement

- **Objective:** Establish the cross-service behavior for Banny Network's Work Station under cold renderer conditions.
- **System fit:** The real Base item requires a project and inventory read before the renderer can name it. Center currently abandons that read before completion on both measured cold requests. The HTTP integration harness connects the existing Center handler to the real Juicebox handler, preserving cancellation budgets and real read-only upstream data.
- **Reuse and simplicity:** Allow item metadata five seconds within the existing eight-concurrent-reader limit and keep project metadata on its existing timeout. Keep the existing eight-second image deadline unless the independent cold image test shows a need.
- **Evidence and unknowns:** In two independent uncached renderer processes, item JSON succeeded at 2.189s and 2.171s. Center served generic text after 2.003s and 2.005s. PNGs matched the known item image on both requests.
- **Verification:** Add a delayed item metadata regression. Repeat the cross-service smoke with cold JSON and independently cold PNG, browser/canonical destinations and image dimensions. Re-run share/app tests, typecheck and production build.
- **Resource budget:** Use sequential local GET handlers against the real public read-only endpoints, one selected item, separate fresh processes and no deployment.

## Review

The real Base project 4, tier 5 resolved as Work Station in 2.682s with a fresh renderer and a 5s item metadata budget. An independently cold 1200 × 630 PNG rendered in 2.276s within the existing 8s image budget. The bytes in both runs matched the Juicescan preview (SHA-256 86d8d7937c353e836ad6c4d67fc985ac2f6d2c3413a40ee9f75ee73bf1cb27c3). The human route returned the item-specific Juicescan hash in 2ms. Both integration runs used the local handlers and real external reads. All 58 share/app tests, TypeScript, production build and diff checks passed.

## Plan refinement

- **Objective:** Publish the verified Juicescan pay minimum update on the official project and item links.
- **System fit:** Center's directory owns the immutable browser destination for /inspect. The API and crawler rendering use the shared directory pointer.
- **Reuse and simplicity:** Change the existing pointer and its source reference once the two independent pins and served static bytes agree.
- **Evidence and unknowns:** Prior CID bafybeifmwwqhsyohhkgcwhpdwmfr3gkexuli3a2lfesp4hltfxpsfzuje4 came from Juicescan c67ec78. Await its checked successor CID and main commit.
- **Verification:** Check directory and inspector routes, run the normal Center release checks, and verify the official live redirect to the new CID for the Ethereum SOS project and item.
- **Resource budget:** One pointer update, existing tests and official CI. Use the existing deployment without a wallet operation.

- [x] Verify the immutable client and update the directory.
- [ ] Verify the official project and item redirects following rollout.

### Review

Filebase and Pinata pinned the same content address. The exact e165e29 release passed all 3,128 Juicescan unit tests and 164 browser checks. Both public gateways delivered byte-identical copies of the index, entry script, stylesheet, manifest and four checked feature modules. A public browser checkout of the SOS tier showed 100 GLAMSTERDAMNED for 0.01 ETH. All 63 focused Center route and directory tests and the production build passed.

## Plan refinement

- **Objective:** Serve the verified Juicescan wallet and Relayr progress release on official inspector, project and item links.
- **System fit:** The immutable build owns payment progress. Center owns the single official inspector destination and preserves the project and tier fragments.
- **Reuse and simplicity:** Use the existing public-build settings, production publisher, Filebase and Pinata, shared inspector URL and normal deployment.
- **Evidence and unknowns:** Source head 5d71140 is under review. Verify the actual merged revision and its final content address before changing Center.
- **Verification:** Run exact-source gates, check both pins and served wallet and Relayr chunks, and exercise the public project and shop route after Center deploys. Browser checks use read-only quotes or local fixtures.
- **Resource budget:** Reuse installed dependencies and existing tests. One immutable client upload and one reviewed pointer update.

- [x] Verify the merged build and gateway bytes.
- [ ] Verify official routing after deployment.

### Review

Juicescan b253ef1 passed 3,144 unit tests and 168 browser tests. The 59 runtime files, including the new destination proof module, matched the merged build at each of two gateways. Both providers pinned bafybeiaqymz3qaqiinhzd2rz6i4vyzs6xhzlvhvkhiqjomnlokhs6tqjiq. The immutable client kept the browser responsive with a delayed receipt and retained the expected SOS tier quote.

## Plan refinement

- **Objective:** Direct official inspector, project and item links to the tested Juicescan payout review and attribution release.
- **System fit:** Juicescan owns the review and activity wording. Center provides one immutable inspector URL shared by project links and item deep links.
- **Reuse and simplicity:** Update the single existing Juicescan URL and source annotation once both pins and served runtime assets are verified.
- **Evidence and unknowns:** Center main 2c5983f currently serves Juicescan b253ef1. Record the newly merged client revision and verified CID before changing the pointer.
- **Verification:** Compare public bytes to the exact production build, run Center route tests and CI, and check the public inspector, project and item redirects after deployment.
- **Resource budget:** Reuse existing tests, gateway checks and the normal deployment path. Preserve the existing release if verification fails.

- [x] Verify both client pins and served bytes.
- [ ] Verify the new official routes after rollout.

### Review

Filebase and Pinata both pinned the production build of Juicescan a0cb0ae. All 59 runtime assets matched byte for byte through the public Center and Filebase gateways. The Juicescan release passed the hosted unit, coverage and browser checks, including 168 production browser tests.
A read-only browser fixture against the immutable release showed the payout minimum, ordinary confirmation after agreement, the initiator link and completed wallet steps. Center’s build and all 63 directory, application and share route checks passed.

## Plan refinement

- **Objective:** Point the official inspector at the verified Juicescan release with accurate holder cash-out availability.
- **System fit:** The directory owns the public inspector pointer and preserves project and item deep links.
- **Reuse and simplicity:** Change the existing directory entry after verifying the immutable build at both providers.
- **Evidence and unknowns:** Wait for Juicescan main, matching pins and both gateway byte checks.
- **Verification:** Build Center, test directory and inspect routes, then check live production redirects.
- **Resource budget:** Use the existing release process and update the single pointer once.
- [ ] Publish and verify the official inspector pointer.

### Review

Juicescan 562f426 passed release CI. Filebase and Pinata pinned CID bafybeic4auxfs2ak3sadk5u3gphobj6ay67aydg4hgk4pzi3bdo5b3a6wi, and both gateways serve the release assets. Center's build and 63 directory, app and share tests passed with this pointer.

## Plan refinement

- **Objective:** Publish the official Juicescan release that displays current project owners and their verified grants.
- **System fit:** The directory defines the one target used by inspector, project and item routes.
- **Reuse and simplicity:** Update the existing URL and release revision after public byte verification.
- **Evidence and unknowns:** Verify the merged Juicescan build on both pinning providers and gateways before moving the official link.
- **Verification:** Run Center's build, directory and route tests and follow the live redirects after deployment.
- **Resource budget:** Use existing CI, publishing tools, route coverage and one directory value.

- [x] Verify immutable release bytes, then update and test the official link.

Review: Filebase and Pinata pinned Juicescan 59ae5c5 at bafybeibcbtwe2d4qtagldbvpsgxhcduy652aasa5u4vnd66cz6qbiuth7y. Both public gateways served all 63 verified files. The public SOS Owner tab showed jango.eth and excluded the former owner’s delegate and edit action. Center’s build and 63 directory, app and share route tests passed.

## Plan refinement

- **Objective:** Point the official inspector, project and shop links at the verified payment preview, activity, reserved-split and multi-chain treasury release.
- **System fit:** Center's directory provides the common URL for project detail and shop item links.
- **Reuse and simplicity:** Update the existing Juicescan URL and comment once the merged client release is verified.
- **Evidence and unknowns:** Require matching Filebase and Pinata roots and compare both gateways with the local release build.
- **Verification:** Run Center's build and directory, application and share route tests. Follow the public project and item routes after deployment.
- **Resource budget:** Reuse the existing publish tooling and tests. One pointer update.

- [x] Verify both pins and gateway bytes; update the official link and test the Center routes.

Review: Juicescan PRs #178 and #179 merged into 42f4118. Filebase and Pinata returned the same CID. Both public gateways served all 63 files byte for byte. The deployed SOS Funds tab listed Ethereum, Optimism, Base and Arbitrum for payouts and surplus allowances. The Rulesets and Owner tabs reflected the zero reserved rate. Center’s build and 63 directory, app and share tests passed.

## Plan refinement

- **Objective:** Point Center’s official inspector link at the verified Juicescan treasury spacing release.
- **System fit:** The shared directory URL owns routing from the inspector, project and shared shop links.
- **Reuse and simplicity:** Change the current content identifier in one place after both providers report the same pin.
- **Evidence and unknowns:** Confirm merged Juicescan source, matching gateway bytes and rendered CSS before changing the live URL.
- **Verification:** Run inspector routing tests and the build. Verify all three production redirects and the crawler preview after deployment.
- **Resource budget:** Reuse existing gateway, browser and routing probes. The previous immutable release stays available.
- [ ] Update and verify the official inspector.

Review: Filebase and Pinata returned the same CID for the merged Juicescan build. The immutable site showed the new 8px and 16px spacing on desktop and mobile. All 63 inspector, directory and share tests and the production build passed.
