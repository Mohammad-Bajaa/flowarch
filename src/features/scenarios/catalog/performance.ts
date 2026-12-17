import { defineScenario as define, step as s, variant as v } from "../builders";

export const performance = [
  define(
    {
      id: "cache-aside",
      title: "The shortcut to a faster response",
      summary:
        "Compare a cache hit with a database round trip in a cache-aside flow.",
      category: "Performance & scale",
      difficulty: "Beginner",
      learning: [
        "Cache-aside reads",
        "Cache misses and TTL",
        "The database remains authoritative",
      ],
      variants: [
        v("miss", "Cache miss", [
          s(
            "Request product details",
            "The Next.js client requests a product from the catalog API.",
            ["request"],
          ),
          s(
            "Look in the cache",
            "The API checks Redis before querying the primary database.",
            ["cache"],
          ),
          s(
            "No cached value",
            "The key is absent or expired. A cache miss is expected behavior, not a failed request.",
            ["cache"],
            {
              reverse: true,
              nodes: { cache: "waiting" },
              metric: "Cache: MISS",
            },
          ),
          s(
            "Read the database",
            "The API retrieves the authoritative product record from PostgreSQL.",
            ["database"],
          ),
          s(
            "Return the product record",
            "PostgreSQL returns the requested record.",
            ["database"],
            { reverse: true, tone: "success", nodes: { db: "success" } },
          ),
          s(
            "Populate Redis",
            "The API caches the result with an expiry so later reads can avoid the database.",
            ["cache"],
            { tone: "success", nodes: { cache: "success" } },
          ),
          s(
            "Send the response",
            "The client receives the product. Writes need a separate invalidation or update policy.",
            ["request"],
            {
              reverse: true,
              tone: "success",
              nodes: { client: "success" },
              metric: "Database read: 1",
            },
          ),
        ]),
        v("hit", "Cache hit", [
          s(
            "Request the same product",
            "A later request reaches the catalog API while the cached value is valid.",
            ["request"],
          ),
          s(
            "Find a cached value",
            "Redis contains the requested product under its cache key.",
            ["cache"],
            { nodes: { cache: "success" }, metric: "Cache: HIT" },
          ),
          s(
            "Return directly from Redis",
            "The API reads the cached representation. PostgreSQL receives no query for this request.",
            ["cache"],
            { reverse: true, tone: "success" },
          ),
          s(
            "Respond without a database read",
            "The shorter path completes. Animation duration is illustrative and does not measure real latency.",
            ["request"],
            {
              reverse: true,
              tone: "success",
              nodes: { client: "success", db: "idle" },
              metric: "Database reads: 0",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "nextjs", "Storefront", "Product details", 0, 1],
      ["api", "api", "Catalog API", "Cache-aside policy", 1, 1],
      ["cache", "redis", "Product cache", "Cached records with TTL", 2, 0],
      ["db", "postgresql", "Product database", "Source of truth", 2, 2],
    ],
    [
      ["request", "client", "api", "GET /products/42"],
      ["cache", "api", "cache", "GET / SET"],
      ["database", "api", "db", "SELECT product"],
    ],
  ),

  define(
    {
      id: "load-balancing",
      title: "Share the traffic",
      summary:
        "Distribute incoming requests across a pool of healthy application servers.",
      category: "Performance & scale",
      difficulty: "Beginner",
      learning: [
        "Round-robin routing",
        "Shared persistence",
        "Health-aware server pools",
      ],
      variants: [
        v("balanced", "Healthy server pool", [
          s(
            "Requests enter the gateway",
            "Several browser requests reach HAProxy.",
            ["incoming"],
            { metric: "Healthy backends: 3" },
          ),
          s(
            "Route the first request",
            "The first request is forwarded to server A.",
            ["a"],
            { nodes: { a: "active" }, metric: "Request 1 → server A" },
          ),
          s(
            "Route the next requests",
            "A simplified round-robin policy forwards later requests to servers B and C.",
            ["b", "c"],
            { nodes: { a: "idle", b: "active", c: "active" } },
          ),
          s(
            "Use a shared source of truth",
            "The instances can read the same database. Application state should not depend on one local process.",
            ["db-a", "db-b", "db-c"],
          ),
          s(
            "Return responses",
            "The servers send responses back through the gateway.",
            ["a", "b", "c"],
            {
              reverse: true,
              tone: "success",
              nodes: { a: "success", b: "success", c: "success" },
            },
          ),
          s(
            "Complete the requests",
            "The client receives the responses without knowing which backend served each one.",
            ["incoming"],
            { reverse: true, tone: "success", nodes: { client: "success" } },
          ),
        ]),
        v("unhealthy", "One backend is unhealthy", [
          s(
            "A health check fails",
            "HAProxy marks server B unhealthy after its configured checks fail.",
            [],
            { nodes: { b: "offline" }, metric: "Healthy backends: 2" },
          ),
          s(
            "New requests arrive",
            "Incoming traffic still reaches the gateway.",
            ["incoming"],
          ),
          s(
            "Skip the unhealthy instance",
            "Only servers A and C receive new requests. Removing a backend does not automatically recover an in-flight request.",
            ["a", "c"],
          ),
          s(
            "Serve from the remaining pool",
            "Healthy instances return the response while server B is investigated.",
            ["a", "c"],
            {
              reverse: true,
              tone: "success",
              nodes: { a: "success", c: "success" },
            },
          ),
        ]),
      ],
    },
    [
      ["client", "browser", "Browser", "Incoming requests", 0, 1],
      ["lb", "haproxy", "Load balancer", "Healthy backend pool", 1, 1],
      ["a", "server", "Server A", "Application instance", 2, 0],
      ["b", "server", "Server B", "Application instance", 2, 1],
      ["c", "server", "Server C", "Application instance", 2, 2],
      ["db", "postgresql", "Shared database", "Persistent records", 3, 1],
    ],
    [
      ["incoming", "client", "lb", "HTTPS"],
      ["a", "lb", "a", "Request 1"],
      ["b", "lb", "b", "Request 2"],
      ["c", "lb", "c", "Request 3"],
      ["db-a", "a", "db", "Read"],
      ["db-b", "b", "db", "Read"],
      ["db-c", "c", "db", "Read"],
    ],
  ),

  define(
    {
      id: "horizontal-autoscaling",
      title: "More traffic. More room.",
      summary:
        "Watch a Kubernetes service grow its ready replica pool as demand increases.",
      category: "Performance & scale",
      difficulty: "Intermediate",
      learning: [
        "Horizontal autoscaling",
        "Readiness before routing",
        "Containerized application replicas",
      ],
      variants: [
        v("scale", "Traffic surge and recovery", [
          s(
            "A quiet service",
            "One Node.js container is ready. The additional replicas shown in the diagram are not running yet.",
            ["incoming", "pod-a"],
            {
              nodes: { b: "offline", c: "offline" },
              metric: "Ready replicas: 1",
            },
          ),
          s(
            "Demand increases",
            "Ingress receives more traffic. An autoscaler observes its configured metrics; real scaling is not instantaneous.",
            ["incoming", "pod-a"],
            { nodes: { a: "waiting" }, metric: "Demand above target" },
          ),
          s(
            "Schedule new containers",
            "Kubernetes schedules two new containerized replicas from the application image.",
            ["scale-b", "scale-c"],
            {
              nodes: { b: "waiting", c: "waiting" },
              metric: "New replicas starting",
            },
          ),
          s(
            "Pass readiness checks",
            "The replicas become eligible for routing only after they report ready.",
            [],
            {
              nodes: { a: "idle", b: "success", c: "success" },
              metric: "Ready replicas: 3",
            },
          ),
          s(
            "Distribute the load",
            "Nginx routes through the service's ready endpoint pool. Each pod can access the shared Redis cache.",
            ["pod-a", "pod-b", "pod-c"],
          ),
          s(
            "Use shared cache state",
            "Container instances avoid relying on process-local session or cache data.",
            ["cache-a", "cache-b", "cache-c"],
          ),
          s(
            "Scale down after demand drops",
            "After a stabilization period, excess replicas drain and stop. This sequence compresses the real timing.",
            ["pod-a"],
            {
              nodes: { a: "success", b: "offline", c: "offline" },
              metric: "Ready replicas: 1",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "browser", "Traffic", "Changing demand", 0, 1],
      ["ingress", "nginx", "Ingress", "Service routing", 1, 1],
      ["k8s", "kubernetes", "Autoscaler", "Desired replica count", 1, 3],
      ["a", "nodejs", "Pod A", "Docker application image", 2, 0],
      ["b", "nodejs", "Pod B", "Docker application image", 2, 1.5],
      ["c", "docker", "Pod C", "Node.js container image", 2, 3],
      ["redis", "redis", "Shared cache", "External to replicas", 3, 1.5],
    ],
    [
      ["incoming", "client", "ingress", "HTTPS"],
      ["pod-a", "ingress", "a", "Ready endpoint"],
      ["pod-b", "ingress", "b", "Ready endpoint"],
      ["pod-c", "ingress", "c", "Ready endpoint"],
      ["scale-b", "k8s", "b", "Schedule"],
      ["scale-c", "k8s", "c", "Schedule"],
      ["cache-a", "a", "redis", "Cache"],
      ["cache-b", "b", "redis", "Cache"],
      ["cache-c", "c", "redis", "Cache"],
    ],
  ),

  define(
    {
      id: "rate-limiting",
      title: "A fair share of the API",
      summary:
        "Allow normal requests while refusing traffic that exceeds a shared limit.",
      category: "Performance & scale",
      difficulty: "Intermediate",
      learning: [
        "Distributed rate limiting",
        "Atomic counters",
        "429 and retry windows",
      ],
      variants: [
        v("allowed", "Within the limit", [
          s(
            "A client calls the API",
            "Nginx forwards an incoming request to NestJS.",
            ["incoming", "route"],
          ),
          s(
            "Check a shared request budget",
            "The API atomically checks and increments a Redis-backed counter for the client and time window.",
            ["counter"],
            { metric: "Budget remaining" },
          ),
          s(
            "Allow the request",
            "The request is inside its budget, so the protected operation runs.",
            [],
            {
              nodes: { api: "success", redis: "success" },
              metric: "Request allowed",
            },
          ),
          s(
            "Return a normal response",
            "The client receives a successful response through the ingress.",
            ["route", "incoming"],
            {
              reverse: true,
              tone: "success",
              nodes: { client: "success" },
              metric: "200 · OK",
            },
          ),
        ]),
        v("limited", "Budget exceeded", [
          s(
            "A burst reaches the API",
            "The same client sends requests faster than its configured limit.",
            ["incoming", "route"],
          ),
          s(
            "The request budget is exhausted",
            "The atomic Redis operation reports that the client has exhausted the current window.",
            ["counter"],
            { nodes: { redis: "waiting" }, metric: "Budget exhausted" },
          ),
          s(
            "Reject before expensive work",
            "The API returns 429 with retry guidance. The protected operation is not executed.",
            ["route", "incoming"],
            {
              reverse: true,
              tone: "error",
              nodes: { client: "waiting", api: "waiting" },
              metric: "429 · Too Many Requests",
            },
          ),
          s(
            "Wait for a new budget",
            "The client backs off until the retry window permits another attempt.",
            [],
            { metric: "Client backs off" },
          ),
        ]),
      ],
    },
    [
      ["client", "browser", "API client", "Per-client request budget", 0, 1],
      ["nginx", "nginx", "Ingress", "Forward requests", 1, 1],
      ["api", "nestjs", "Protected API", "Check before execution", 2, 1],
      ["redis", "redis", "Shared counter", "Atomic budget & expiry", 3, 1],
    ],
    [
      ["incoming", "client", "nginx", "HTTPS"],
      ["route", "nginx", "api", "Request"],
      ["counter", "api", "redis", "Check & increment"],
    ],
  ),
];
