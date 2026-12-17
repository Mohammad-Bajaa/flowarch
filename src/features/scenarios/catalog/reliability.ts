import { defineScenario as define, step as s, variant as v } from "../builders";

export const reliability = [
  define(
    {
      id: "retry-and-dead-letter",
      title: "When a job needs another chance",
      summary:
        "Retry transient failures, then isolate a job that cannot be processed.",
      category: "Reliability & operations",
      difficulty: "Intermediate",
      learning: [
        "Bounded retries with backoff",
        "Dead-letter queues",
        "Idempotent jobs",
      ],
      variants: [
        v("recovered", "Retry succeeds", [
          s(
            "Submit a job",
            "The API puts a job with a stable identifier on RabbitMQ.",
            ["enqueue"],
          ),
          s(
            "The worker consumes it",
            "A worker attempts the operation against the database.",
            ["consume", "write"],
          ),
          s(
            "A transient failure occurs",
            "The database operation fails. The worker does not acknowledge the job as complete.",
            ["write"],
            {
              reverse: true,
              tone: "error",
              nodes: { worker: "error", db: "error" },
              metric: "Attempt 1 failed",
            },
          ),
          s(
            "Back off before retrying",
            "A configured delayed retry waits before delivering the job again. The wait is compressed here.",
            [],
            {
              nodes: { worker: "waiting", db: "idle" },
              durationMs: 3000,
              metric: "Retry backoff",
            },
          ),
          s(
            "Retry the operation",
            "The next delivery uses the same job ID. An idempotent write protects against repeated execution.",
            ["consume", "write"],
            { nodes: { worker: "active" }, metric: "Attempt 2" },
          ),
          s(
            "Acknowledge success",
            "The operation succeeds and the worker acknowledges the job.",
            ["consume"],
            {
              reverse: true,
              tone: "success",
              nodes: { worker: "success", db: "success" },
              metric: "Job complete",
            },
          ),
        ]),
        v("dead-letter", "Retries exhausted", [
          s(
            "Deliver a problematic job",
            "The queue delivers a job that cannot be processed.",
            ["consume"],
          ),
          s(
            "The operation fails",
            "The worker records the first failure.",
            ["write"],
            {
              tone: "error",
              nodes: { worker: "error" },
              metric: "Attempt 1 failed",
            },
          ),
          s(
            "Wait and retry",
            "A delayed retry policy makes another bounded attempt; it avoids a tight requeue loop.",
            ["consume"],
            {
              nodes: { worker: "waiting" },
              durationMs: 3000,
              metric: "Backoff, then attempt 2",
            },
          ),
          s(
            "The retry limit is reached",
            "The worker fails again. The configured retry budget is exhausted.",
            ["write"],
            {
              tone: "error",
              nodes: { worker: "error" },
              metric: "Retry budget exhausted",
            },
          ),
          s(
            "Move to a dead-letter queue",
            "RabbitMQ routes the rejected message to a dead-letter queue for inspection and controlled replay.",
            ["dead-letter"],
            {
              tone: "error",
              nodes: { dlq: "waiting" },
              metric: "Needs investigation",
            },
          ),
        ]),
      ],
    },
    [
      ["api", "api", "Job API", "Stable job IDs", 0, 0],
      ["queue", "rabbitmq", "Work queue", "Delayed retry policy", 1, 0],
      ["worker", "worker", "Job worker", "Bounded attempts", 2, 0],
      ["db", "database", "Data store", "Idempotent writes", 3, 0],
      ["dlq", "rabbitmq", "Dead-letter queue", "Inspect & replay", 1, 2],
    ],
    [
      ["enqueue", "api", "queue", "Enqueue"],
      ["consume", "queue", "worker", "Deliver / acknowledge"],
      ["write", "worker", "db", "Operation"],
      ["dead-letter", "queue", "dlq", "Dead-letter route", "bottom", "top"],
    ],
  ),

  define(
    {
      id: "circuit-breaker",
      title: "Keep serving when a dependency fails",
      summary:
        "Open a circuit, serve a labeled cached fallback, and probe for recovery.",
      category: "Reliability & operations",
      difficulty: "Advanced",
      learning: [
        "Closed, open and half-open states",
        "Degraded responses",
        "Bounded recovery probes",
      ],
      variants: [
        v("recovery", "Failure and recovery", [
          s(
            "Call the primary service",
            "The API normally calls a downstream service while the circuit is closed.",
            ["request", "primary"],
            { metric: "Circuit: CLOSED" },
          ),
          s(
            "The dependency fails",
            "Repeated failures cross the configured threshold. The API opens the circuit.",
            ["primary"],
            {
              reverse: true,
              tone: "error",
              nodes: { service: "offline" },
              metric: "Circuit: OPEN",
            },
          ),
          s(
            "Stop calling the failing service",
            "A new client request arrives. The open circuit prevents another downstream call.",
            ["request"],
            { metric: "Fail fast; no downstream call" },
          ),
          s(
            "Read a cached fallback",
            "The API uses a cached representation when the product's rules permit stale data.",
            ["fallback"],
            { nodes: { cache: "success" } },
          ),
          s(
            "Return a degraded response",
            "The response explicitly indicates that cached data is being served. Not every operation has a safe fallback.",
            ["request"],
            {
              reverse: true,
              nodes: { client: "waiting" },
              metric: "Degraded · cached response",
            },
          ),
          s(
            "Allow a recovery probe",
            "After a cooldown, the half-open circuit allows a limited probe rather than all waiting traffic.",
            ["primary"],
            { nodes: { service: "waiting" }, metric: "Circuit: HALF-OPEN" },
          ),
          s(
            "The probe succeeds",
            "A successful probe meets the configured recovery policy and closes the circuit.",
            ["primary"],
            {
              reverse: true,
              tone: "success",
              nodes: { service: "success" },
              metric: "Circuit: CLOSED",
            },
          ),
          s(
            "Resume the primary path",
            "New requests can use the recovered dependency again.",
            ["request", "primary"],
            {
              nodes: { client: "success" },
              metric: "Primary service restored",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "react", "Client", "Normal or degraded view", 0, 1],
      ["api", "api", "Resilient API", "Circuit-breaker policy", 1, 1],
      ["service", "server", "Primary service", "Downstream dependency", 2, 0],
      ["cache", "redis", "Fallback cache", "Labeled stale data", 2, 2],
    ],
    [
      ["request", "client", "api", "Request / response"],
      ["primary", "api", "service", "Primary call / probe"],
      ["fallback", "api", "cache", "Fallback read"],
    ],
  ),

  define(
    {
      id: "blue-green-deployment",
      title: "A new release, a controlled switch",
      summary:
        "Bring a new container version online before switching application traffic.",
      category: "Reliability & operations",
      difficulty: "Advanced",
      learning: [
        "Blue-green releases",
        "Readiness and smoke tests",
        "Rollback-compatible data changes",
      ],
      variants: [
        v("release", "Successful release", [
          s(
            "Blue serves current traffic",
            "The blue application version is live. Green is not ready to receive traffic.",
            ["incoming", "blue"],
            { nodes: { green: "offline" }, metric: "Traffic → blue v1" },
          ),
          s(
            "Deploy the green image",
            "Kubernetes starts the new Docker application image alongside the current version.",
            ["deploy"],
            { nodes: { green: "waiting" }, metric: "Green v2 starting" },
          ),
          s(
            "Check readiness",
            "Readiness checks and smoke tests succeed before the new version is made live.",
            ["health"],
            { nodes: { green: "success" }, metric: "Green v2 ready" },
          ),
          s(
            "Switch new traffic",
            "The ingress or service configuration switches new requests to green. Blue can drain existing connections.",
            ["incoming", "green"],
            { nodes: { blue: "waiting" }, metric: "Traffic → green v2" },
          ),
          s(
            "Use the existing data",
            "Both versions must be compatible with the database schema during the rollout and rollback window.",
            ["green-db"],
          ),
          s(
            "Keep a rollback window",
            "Blue remains available temporarily while the new version is monitored.",
            ["green"],
            {
              tone: "success",
              nodes: { blue: "idle", green: "success" },
              metric: "Release complete",
            },
          ),
        ]),
        v("rollback", "Smoke test fails", [
          s(
            "Blue remains live",
            "The existing release continues serving requests.",
            ["incoming", "blue"],
            { nodes: { green: "offline" }, metric: "Traffic → blue v1" },
          ),
          s(
            "Start the candidate release",
            "Kubernetes starts the green container without moving public traffic.",
            ["deploy"],
            { nodes: { green: "waiting" } },
          ),
          s(
            "A smoke test fails",
            "The candidate fails validation. It is not safe to receive user requests.",
            ["health"],
            {
              tone: "error",
              nodes: { green: "error" },
              metric: "Candidate rejected",
            },
          ),
          s(
            "Keep traffic on blue",
            "The failed candidate is removed. No public traffic switch was made.",
            ["incoming", "blue"],
            {
              nodes: { green: "offline", blue: "success" },
              metric: "Blue remains live",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "browser", "Users", "Active application traffic", 0, 1],
      ["ingress", "nginx", "Ingress", "Blue / green routing", 1, 1],
      ["blue", "nodejs", "Blue · v1", "Current Docker image", 2, 0],
      ["green", "docker", "Green · v2", "Candidate Node.js image", 2, 2],
      ["db", "postgresql", "Application data", "Compatible schema", 3, 1],
      ["k8s", "kubernetes", "Deployment control", "Schedule & validate", 1, 3],
    ],
    [
      ["incoming", "client", "ingress", "HTTPS"],
      ["blue", "ingress", "blue", "Current version"],
      ["green", "ingress", "green", "New version"],
      ["deploy", "k8s", "green", "Deploy image"],
      ["health", "k8s", "green", "Readiness & smoke test", "top", "bottom"],
      ["blue-db", "blue", "db", "Data"],
      ["green-db", "green", "db", "Data"],
    ],
  ),

  define(
    {
      id: "centralized-logging",
      title: "Follow one request through the noise",
      summary:
        "Correlate logs from several services using one request identifier.",
      category: "Reliability & operations",
      difficulty: "Beginner",
      learning: ["Correlation IDs", "Structured logs", "Centralized indexing"],
      variants: [
        v("trace", "Trace a request", [
          s(
            "A request enters the system",
            "Nginx assigns or accepts a validated correlation ID and forwards it to the API.",
            ["request"],
            { metric: "Request ID: req-42" },
          ),
          s(
            "Propagate the request ID",
            "The Node.js API passes the same ID when calling the Laravel service.",
            ["service"],
          ),
          s(
            "Emit structured logs",
            "Ingress and both services emit structured records containing req-42. Sensitive fields must be redacted before shipping.",
            ["nginx-log", "node-log", "laravel-log"],
          ),
          s(
            "Collect and normalize",
            "A log collector batches records and normalizes their timestamp, service and severity fields.",
            ["index"],
          ),
          s(
            "Index for investigation",
            "Elasticsearch indexes the records for search.",
            [],
            {
              nodes: { search: "success" },
              metric: "Correlated records indexed",
            },
          ),
          s(
            "Search by correlation ID",
            "An operator searches for req-42 from a local log dashboard.",
            ["query"],
          ),
          s(
            "Inspect the request journey",
            "Matching records show the request's path across services. Correlated logs complement, rather than replace, distributed tracing.",
            ["query"],
            {
              reverse: true,
              tone: "success",
              nodes: { dashboard: "success" },
              metric: "Filter: req-42",
            },
          ),
        ]),
      ],
    },
    [
      ["nginx", "nginx", "Ingress", "Attach correlation ID", 0, 0],
      ["api", "nodejs", "Public API", "Propagate request ID", 1, 0],
      [
        "service",
        "laravel",
        "Business service",
        "Structured application logs",
        2,
        0,
      ],
      ["collector", "worker", "Log collector", "Batch & normalize", 1, 2],
      ["search", "elasticsearch", "Log index", "Searchable records", 2, 2],
      ["dashboard", "react", "Log dashboard", "Filter by request ID", 3, 2],
    ],
    [
      ["request", "nginx", "api", "req-42"],
      ["service", "api", "service", "req-42"],
      ["nginx-log", "nginx", "collector", "Access log", "bottom", "left"],
      ["node-log", "api", "collector", "API log", "bottom", "top"],
      ["laravel-log", "service", "collector", "Service log", "bottom", "right"],
      ["index", "collector", "search", "Index batch"],
      ["query", "dashboard", "search", "Search req-42", "left", "right"],
    ],
  ),
];
