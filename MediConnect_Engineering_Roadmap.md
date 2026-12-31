# MediConnect Engineering Roadmap

**30 December 2026 · Version 1.0 · Phase 0 complete · Next up: Phase 1**

Build a healthcare scheduling platform you can demonstrate under concurrent load, recover after a failure and explain in an interview. Keep React, Express, MongoDB and the **modular monolith**. Scale the same backend across several processes before considering any service extraction.

## How to use this file

Work by topic. Check off a phase when its acceptance check passes and you can explain the result. The phase numbers are stable references for discussions, commits and agent prompts. There is no fixed deadline.

| Milestone | Phases | What you can demonstrate |
|---|---|---|
| Reliable core | 0–4 | One slot, one booking. Repeated payment verification applies money once. Access depends on the relationship to the record. |
| Product demo | 5–10 | A patient joins a queue, gets an updated wait estimate and reconnects after a network interruption. |
| Repeatable delivery | 11–19 | One command starts the stack. Three replicas serve traffic. Jenkins and GitHub Actions validate changes. |
| Operations lab | 20–25 | Deploy to local Kubernetes, recover a failed replica, roll back a release and explain measured performance. |
| Portfolio release | 26–29 | Cloud design, optional public demo and a reproducible engineering case study. |

**First résumé checkpoint:** publish the concurrency case study after Phase 4 if the checks pass. Add the queue demo after Phase 10. You can use both while learning infrastructure.

### Working agreement for AI-assisted implementation

1. **Learn.** Trace one real request in MediConnect. Predict what happens on a retry, a concurrent request or a failure.
2. **Decide.** Compare at least two sensible approaches. Record the decision, the trade-off and what would change it.
3. **Delegate.** Give the coding agent a narrow task, the business rule, permitted changes and acceptance checks. Ask it to reproduce the problem first.
4. **Review.** Inspect the diff and test output. Ask the agent to explain unexpected changes and demonstrate rollback for migrations.
5. **Prove.** Save commands, environment, commit, results and limitations. Explain the design without reading the generated code.

Use synthetic patients, isolated databases and sandbox providers. Keep credentials and identifiable records out of the repository, screenshots, logs and agent prompts.

## Phase 0 — Audited baseline

- [x] Review the uploaded project, trace the primary flows, build the frontend and run the existing tests.

The reviewed snapshot had 12 backend modules, 13 registered Mongoose models and 65 route declarations. Recheck these observations if the working repository has changed.

| Experiment on the audited snapshot | Observed | Acceptance target |
|---|---|---|
| 20 sequential attempts for one doctor slot | 1 confirmed | Preserve this result |
| 20 simultaneous attempts for the same slot, three runs | 14, 12 and 13 confirmed | Exactly 1 per run, remaining distinct requests receive a conflict |
| 20 distinct patients joining one queue concurrently, three runs | 2 tokens issued each run | 20 distinct tokens and no duplicate-key failures |
| Invoice settlement with Mongoose 9.1.6 | Update rejected because the pipeline option was missing | Correct balance after repeated verification |
| Existing automated suite | 5 AI contract tests and 6 mocked payment tests passed with placeholder settings | Preserve them and add real database tests |
| Frontend | Production build passed, lint configuration missing | Both commands pass from a clean checkout |

These were local service-level experiments against MongoDB 7.0.14. They establish correctness problems. HTTP throughput, live provider behaviour and production capacity remain unmeasured.

## Milestone 1 — Reliable core

### Phase 1 — Architecture and reproducible setup

- [ ] **Learn** how the event loop, controllers, services, repositories, module interfaces and database ownership fit together. Trace a booking from React through Express to MongoDB.
- [ ] **Build** a clean setup guide, validated environment configuration, optional provider adapters, lint rules and a disposable integration database. Map the 12 modules and the remaining admin, doctor and clinic controllers. Enforce public imports and check for cycles.
- [ ] **Verify** that a clean checkout builds and runs core tests without live provider keys. Confirm that an intentionally invalid cross-module import fails the architecture check.

**First patch sequence:** preserve failing regression cases, then fix public role assignment, excessive queue data exposure, report access and invoice settlement before broad refactoring. Phases 3 and 4 expand their coverage. Keep the demo private until these checks pass.

### Phase 2 — Concurrent booking and token allocation

- [ ] **Learn** why two JavaScript requests can interleave at `await`. Compare check-then-insert, unique constraints, atomic updates, optimistic concurrency and locks.
- [ ] **Build** a canonical slot identity using doctor, clinic-local date and normalized time. Define which statuses reserve a slot. Audit existing duplicates before introducing a partial unique index. Return a conflict for an occupied slot and replay the original result for a repeated idempotency key.
- [ ] **Build** an atomic daily counter per clinic, enforce one active token per patient per clinic-day, and guard concurrent queue advancement. Decide whether gaps in numbering are acceptable.
- [ ] **Verify** the original 20-request tests, then repeat with 100 concurrent callers. Check stored records, response counts, retries, cancellation followed by rebooking, clinic midnight and two independent clinics.

**Interview question:** Why can a single Node.js process double-book a slot, and why does adding replicas make a process-local lock insufficient?

### Phase 3 — Transactions, billing and recovery

- [ ] **Learn** atomicity, isolation, MongoDB replica sets, transaction boundaries, conditional updates, retries, idempotency and reconciliation.
- [ ] **Build** database-backed tests for `recordPaymentSuccess`. Validate the update pipeline against the pinned Mongoose version. Preserve integer paise, unique active attempts and applied payment IDs.
- [ ] **Build** explicit appointment, consultation, queue and payment transition rules. Protect related database writes with transactions where necessary. Track external PDF uploads and provider calls separately so a retry can recover from partial completion.
- [ ] **Verify** duplicate verification, simultaneous payment initiation, interrupted invoice creation and a failed PDF upload. Confirm one consultation, one applicable invoice and one balance adjustment after recovery. Document the distinct walk-in billing policy.

### Phase 4 — Identity, permissions and privacy

- [ ] **Learn** authentication, authorization, resource ownership, least privilege, token expiry, revocation, cookies, CORS and CSRF.
- [ ] **Build** a role and resource access matrix. Limit public registration roles, enforce patient ownership and authorized doctor access, separate public queue summaries from authenticated staff events, and remove unsafe secret defaults.
- [ ] **Build** session renewal and logout, account recovery, restricted document access and redacted audit records. Test disabled accounts and expired sessions.
- [ ] **Verify** that unrelated doctors and other patients cannot retrieve protected records. Inspect public event payloads for names, contact details and internal patient identifiers. Run the access matrix through automated tests.

**Save as evidence:** a sequence diagram of the original race, a before-and-after results table, an access matrix and a failure-recovery test report.

## Milestone 2 — A measurable product improvement

### Phase 5 — Database performance

- [ ] **Learn** embedding vs referencing, compound index order, selectivity, query plans, connection pools, cursor pagination and N+1 queries. Review replication, sharding and CAP conceptually.
- [ ] **Build** a repeatable seed generator. Start small, then scale toward 50,000 patients and 500,000 appointments if laptop resources permit. Profile doctor schedules, patient history, queue lookups and dashboard aggregations.
- [ ] **Verify** query plans, documents examined, returned rows and p95 response time before and after each change. Record index storage and write costs.

### Phase 6 — Redis and shared state

- [ ] **Learn** cache-aside, TTL, invalidation, eviction, cache stampedes and the difference between a cache and authoritative storage.
- [ ] **Build** caching for a measured read bottleneck such as approved clinic listings. Move the receptionist’s process-local `Map` to expiring shared sessions with minimal retained data. Keep slot allocation in MongoDB.
- [ ] **Verify** cache hits, invalidation after edits, simultaneous expiry and Redis downtime. Start a conversation on replica A and continue on replica B once Phase 16 is ready.

### Phase 7 — Distributed rate limiting

- [ ] **Learn** fixed windows, sliding windows, token buckets, bursts, atomic counters and backpressure.
- [ ] **Build** different policies for login, password recovery, booking and costly AI calls. Define keys, expiry, trusted proxy handling, HTTP 429 responses and outage behaviour per endpoint.
- [ ] **Verify** boundary timing, independent user budgets and a shared limit across replicas. Explain why a cache outage and a limiter outage may need different handling.

### Phase 8 — Background jobs and reliable events

- [ ] **Learn** synchronous vs asynchronous work, producers, consumers, acknowledgements, at-least-once delivery, retries, backoff and the transactional outbox.
- [ ] **Build** a BullMQ worker for durable appointment notifications. Replace hardcoded notifications. Add reminder cancellation, OCR and report analysis jobs, progress status and failed-job inspection. Keep workers in the same repository and release process.
- [ ] **Verify** worker restart, duplicate delivery, provider timeout, cancellation before a reminder and recovery after a database commit. Compare API acknowledgement time with total job completion time.

### Phase 9 — Live queues and reconnection

- [ ] **Learn** polling, server-sent events, WebSockets, Socket.io rooms, ordering, reconnects and snapshots.
- [ ] **Build** live doctor and patient dashboards alongside the public display. Load a current snapshot on entry and reconnect. Use versioned queue updates and authorized subscriptions. Add the Redis adapter for multiple replicas.
- [ ] **Verify** late joins, missed updates, duplicate events and reconnects. Repeat across replicas in Phase 16. Confirm private data stays out of public broadcasts.

### Phase 10 — Intelligent queues and clinic operations

- [ ] **Learn** FIFO, queue fairness, moving averages, historical estimates, mean absolute error and tenant isolation.
- [ ] **Build** check-in, pause, recall, no-show handling and staff-controlled queue adjustments. Preserve scheduled and walk-in modes. Record consultation start and end times. Introduce doctor-specific estimates with a fallback for limited history.
- [ ] **Build** receptionist permissions and scoped clinic membership. Demonstrate two clinics with isolated staff views. Expand to branches and organization administrators only if the workflow requires them.
- [ ] **Verify** estimates against the existing ten-minutes-per-patient rule on the same held-out synthetic visits. Report mean absolute error in minutes, sample size and limitations. Keep the simpler estimate if it wins.

**Demo script:** join as a patient, pause the queue as staff, call the next token, disconnect a browser, reconnect and show the corrected estimate. Explain which data each viewer can see.

## Milestone 3 — Repeatable delivery

### Where the instances run

An **instance** is one running copy of the backend. A **machine** supplies compute and memory. A **replica** is another copy of the same application. A **load balancer** selects a healthy destination for a request.

| Environment | Who starts the backend? | How traffic reaches it | What a failure teaches |
|---|---|---|---|
| Windows development | You start Node in separate terminals | Same host, ports 5000, 5001 and 5002 | Each process has different memory |
| Local Docker Compose | Docker Engine follows the Compose configuration | NGINX reaches containers on their own addresses at port 5000 | Losing one container differs from losing the laptop |
| Local Kubernetes | A Deployment requests replicas. The scheduler places pods and the node runtime starts containers | Ingress and a Service route to ready pods on port 5000 | Kubernetes replaces a missing pod |
| Public demo on one VM | A release process starts Compose on the VM | HTTPS on 443 reaches the reverse proxy, backend ports stay private | A VM outage stops every replica on that VM |
| Optional multi-VM design | Infrastructure automation provisions VMs. Startup scripts or an orchestrator run the app | A cloud load balancer routes to healthy private targets | A different machine can continue serving traffic |

**Staging** is an isolated release rehearsal with separate data and sandbox integrations. **Production** serves actual users and requires ongoing monitoring, backups, access controls and recovery. A laptop can simulate deployment behaviour, but all local replicas share a physical failure domain.

### Phase 11 — Linux essentials

- [ ] **Learn** shell navigation, users, permissions, environment variables, processes, signals, logs and resource limits using WSL2 on Windows.
- [ ] **Build and verify** a runbook to identify the process listening on a port, inspect its logs, stop it gracefully and confirm that database connections close.

### Phase 12 — Networking and manual replicas

- [ ] **Learn** IP addresses, loopback, ports, DNS, TCP, HTTP, TLS, reverse proxies and host vs container networking.
- [ ] **Build** a development-only instance identifier. From the server folder, open three PowerShell terminals and use the commands below after environment setup.

```powershell
# Terminal 1
$env:PORT = "5000"
npm run dev

# Terminal 2
$env:PORT = "5001"
npm run dev

# Terminal 3
$env:PORT = "5002"
npm run dev
```

- [ ] **Verify** three different process IDs, shared MongoDB records and independent in-memory state. Stop one instance and confirm the other two answer requests.

### Phase 13 — Docker images

- [ ] **Learn** images, containers, build layers, registries, volumes, port publishing and multi-stage builds.
- [ ] **Build** reproducible frontend, backend and worker images. Exclude local secrets, use lockfiles, run with minimal privileges and handle shutdown signals.
- [ ] **Verify** that a clean image starts without host Node dependencies and contains no local environment files.

### Phase 14 — Docker Compose

- [ ] **Learn** service DNS, internal networks, named volumes, dependency readiness and environment overrides.
- [ ] **Build** a development stack and a production-like stack with separately scoped data. Include MongoDB replica-set initialization, Redis, backend, worker and frontend. Keep fixed host port mappings off scalable backend replicas.
- [ ] **Verify** a fresh start, persistence after recreation and a scale-up to three backends. Document a safe reset for disposable data only.

### Phase 15 — NGINX

- [ ] **Learn** reverse proxying, upstream discovery, round robin, least connections, proxy headers and WebSocket upgrades.
- [ ] **Build** one public entry point for frontend, API and Socket.io traffic. Configure routing for the selected Socket.io transports, including session affinity when polling requires it.
- [ ] **Verify** routing to multiple replicas, correct client identity for rate limits and upstream recovery after a container address changes.

### Phase 16 — Horizontal scaling

- [ ] **Learn** stateless request handling, sticky sessions, shared state, readiness, graceful shutdown and single points of failure.
- [ ] **Build** one-replica and three-replica configurations from the same image. Repeat the Phase 6, 7 and 9 checks across instances.
- [ ] **Verify** concurrent booking correctness through NGINX, live queue propagation and recovery after stopping one replica. Compare CPU, memory, errors, p95 and throughput under the same workload.

### Phase 17 — CI/CD fundamentals

- [ ] **Learn** continuous integration, delivery vs deployment, build artifacts, immutable tags, release approval and rollback.
- [ ] **Build and verify** one shared set of commands for lint, tests, build, image creation and smoke checks. Introduce a failing test in a disposable branch and demonstrate that publication stops.

### Phase 18 — Jenkins lab

- [ ] **Learn** controller vs agent, Jenkinsfile stages, credentials, workspaces and archived test reports.
- [ ] **Build** a local Jenkins pipeline to check out a commit, invoke the shared commands, tag an image and deploy to isolated local staging. Use a dedicated build agent.
- [ ] **Verify** a failed build leaves staging untouched. Release a passing version, check health and restore the previous image.

### Phase 19 — GitHub Actions

- [ ] **Learn** hosted runners, events, jobs, permissions, protected environments and reusable workflows.
- [ ] **Build** pull-request checks using the same commands as Jenkins. Publish versioned images on approved releases. Keep public deployment behind an explicit decision.
- [ ] **Verify** a clean runner can reproduce the build. Use GitHub Actions for ongoing repository checks and retain Jenkins as a documented lab.

## Milestone 4 — Local Kubernetes and operations

### Phase 20 — Kubernetes fundamentals

- [ ] **Learn** desired state, control plane, worker nodes, scheduler, kubelet, pods, ReplicaSets, Deployments, Services and namespaces.
- [ ] **Build** a local kind or Minikube cluster. Start with one small workload. Use `kubectl` to inspect events, logs and placement.
- [ ] **Verify** that deleting a managed pod triggers replacement. Explain the difference between restarting a container and replacing a pod.

### Phase 21 — Deploy MediConnect locally

- [ ] **Learn** ConfigMaps, Secrets, resource requests, limits, Ingress, persistent volumes and startup, readiness and liveness probes.
- [ ] **Build** backend and worker Deployments, Services and an Ingress controller. Choose a documented route to test MongoDB and Redis. Keep data lifecycles separate from replaceable app pods.
- [ ] **Verify** a three-replica API rollout, routing only to ready pods and persistence after backend replacement. Keep plaintext credentials out of manifests.

### Phase 22 — Scaling, releases and recovery

- [ ] **Learn** rolling updates, rollback, Horizontal Pod Autoscaler (HPA), node capacity, node autoscaling and Helm fundamentals.
- [ ] **Build** a metrics source, CPU requests and a bounded HPA. Package a repeatable configuration with Helm after understanding raw manifests.
- [ ] **Verify** scale-out under controlled traffic, scale-in after cooldown and rollback of a deliberately unhealthy local release. Record pending pods if resources run out. Explain why adding pods cannot create more laptop capacity.

### Phase 23 — Prometheus and Grafana

- [ ] **Learn** counters, gauges, histograms, percentiles, service indicators, objectives and alert fatigue.
- [ ] **Build** a dashboard for request rate, latency, errors, queue depth, job age, cache hit rate and database pressure. Keep labels low-cardinality.
- [ ] **Verify** a stopped worker causes a visible backlog and alert. Restart it and confirm recovery.

### Phase 24 — Logs and traces

- [ ] **Learn** structured logging, correlation IDs, spans, trace propagation, sampling and redaction.
- [ ] **Build** Pino logs and OpenTelemetry traces across API, outbox and worker. Use a local trace viewer such as Jaeger.
- [ ] **Verify** a synthetic notification can be traced from appointment creation to delivery attempt without logging patient data, credentials or raw reports.

### Phase 25 — Performance and resilience

- [ ] **Learn** load, stress, spike and soak tests. Distinguish throughput, tail latency and business correctness.
- [ ] **Build** k6 scenarios for browsing, contested bookings, queue joins and dashboard reads. Add Playwright coverage for the patient and doctor journey.
- [ ] **Verify** one vs three replicas, cold vs warm cache, a worker restart, unavailable AI provider and one lost backend. Test only your isolated environment. Record the bottleneck even if scaling yields no speedup.

## Milestone 5 — Cloud design and résumé release

### Phase 26 — Cloud fundamentals

- [ ] **Learn** EC2, VMs, subnets, private addresses, security groups, IAM, load balancers, managed databases, DNS, TLS and availability zones.
- [ ] **Design and verify** a single-VM demo and a separate multi-VM reference design. Trace a request, identify failure domains and list compute, storage, backup and network costs. Explain which component provisions hosts and which launches the application.

### Phase 27 — Terraform lab

- [ ] **Learn** providers, resources, variables, state, drift, plan, apply and destroy.
- [ ] **Build and verify** a local disposable resource lab. Inspect a plan, apply locally, confirm an unchanged second plan and remove only lab resources. Protect state and keep cloud spending optional.

### Phase 28 — Release rehearsal and optional public demo

- [ ] **Rehearse locally** using a tagged image, isolated configuration, synthetic data, sandbox payments, backup restore, health verification and rollback.
- [ ] **If hosting is chosen**, start with a budgeted VM, Compose, HTTPS and private data services. Document patching, backups, cost alerts and teardown. Review privacy and security separately before considering any real patient use.
- [ ] **Verify** the public demo or record the same journey locally. Label the environment accurately. A local Kubernetes demo and a hosted Compose demo can coexist.

### Phase 29 — Portfolio and interview preparation

- [ ] **Publish** a README with quick start, architecture diagram, demo, API reference, test commands and known limitations. Include deployment, rollback and recovery instructions.
- [ ] **Write** three short case studies covering booking correctness, queue prediction and replica failure. Include the original symptom, alternatives, decision, experiment, results and remaining limitations.
- [ ] **Practise** a two-minute product demonstration and a ten-minute architecture walkthrough. Explain what the AI agent implemented, what you decided and how you verified it.

## Evidence to keep

Use one row per experiment. Record hardware, OS, runtime versions, dataset seed, warm-up, duration, concurrency and commit alongside the results. Repeat runs under comparable conditions. Keep local measurements separate from public deployment data.

| Experiment | Baseline | After | Evidence |
|---|---|---|---|
| Confirmed bookings per 20 competing attempts | 14 / 12 / 13 | Pending | Response counts and stored appointments |
| Tokens per 20 concurrent joins | 2 / 2 / 2 | Pending | Unique token count and error breakdown |
| Repeated invoice verification | Database update failed | Pending | Invoice balance and applied payment IDs |
| Queue prediction error | Measure fixed 10-minute rule | Pending | Held-out synthetic visits and error in minutes |
| One vs three replicas | Measure one replica | Pending | k6 report, hardware and Grafana snapshot |

**Résumé rule:** use the measured outcome and environment. For example, once verified, report how many simultaneous requests competed for one slot, how many bookings persisted and how many runs passed. Avoid claiming production scale from a laptop benchmark.

## When to revisit microservices

Keep independent workers and horizontally scaled backend replicas within the current project. Revisit extraction only when measured evidence shows a persistent deployment, failure-isolation or scaling problem. Compare the benefit with remote calls, data ownership, consistency, monitoring and operating cost. Record the decision even if the monolith remains the better fit.

Kafka, RabbitMQ, sagas, gRPC, service meshes, database sharding, GitOps and multi-region designs are optional study topics. None is required to finish this roadmap.

## First learning session

Open `server/src/modules/scheduling/services/appointment.service.js` and follow `bookAppointment` from the availability lookup to the insert. Draw the order of operations for two patients competing for one slot. Identify where each request yields control and which rule the database must enforce.

**First deliverable:** a reproducible failing integration test and a one-page explanation of why it fails. Review that evidence before choosing the implementation.

