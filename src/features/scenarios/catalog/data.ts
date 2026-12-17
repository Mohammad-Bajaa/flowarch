import { defineScenario as define, step as s, variant as v } from "../builders";

export const dataScenarios = [
  define(
    {
      id: "background-processing",
      title: "Upload now. Process in the background.",
      summary:
        "Keep the browser responsive while a worker handles an expensive file job.",
      category: "Data & messaging",
      difficulty: "Beginner",
      learning: [
        "Queued background jobs",
        "Fast acknowledgement",
        "Status polling",
      ],
      variants: [
        v("process", "Process an upload", [
          s(
            "Upload a file",
            "The browser uploads a file to Laravel. File bytes stay in a simulated local file store represented by the server.",
            ["upload"],
          ),
          s(
            "Create the job record",
            "The API creates a pending job record and a stable job ID.",
            ["status"],
          ),
          s(
            "Enqueue processing",
            "Laravel places the job on RabbitMQ. Real deployments need a reliable hand-off between the job record and the queue.",
            ["enqueue"],
          ),
          s(
            "Return a job ID",
            "A 202 response lets the browser continue while the job waits for a worker.",
            ["upload"],
            {
              reverse: true,
              tone: "success",
              nodes: { worker: "waiting" },
              metric: "202 · Job accepted",
            },
          ),
          s(
            "A worker processes the file",
            "The worker consumes the job and performs the expensive work outside the request lifecycle.",
            ["consume"],
            { nodes: { worker: "active" } },
          ),
          s(
            "Mark the job complete",
            "The worker writes the result status. Processing should be idempotent because deliveries can repeat.",
            ["result"],
            { tone: "success", nodes: { worker: "success", db: "success" } },
          ),
          s(
            "Poll for the result",
            "The browser checks the job status and sees the completed result.",
            ["upload", "status"],
            { nodes: { client: "success" }, metric: "Job complete" },
          ),
        ]),
      ],
    },
    [
      ["client", "browser", "Browser", "Upload & status view", 0, 1],
      ["api", "laravel", "Upload API", "Accept file & enqueue", 1, 1],
      ["queue", "rabbitmq", "Processing queue", "Pending jobs", 2, 0],
      ["worker", "worker", "File worker", "Process uploaded file", 3, 0],
      ["db", "database", "Job status", "Pending / complete", 2, 2],
    ],
    [
      ["upload", "client", "api", "Upload / poll"],
      ["status", "api", "db", "Job status"],
      ["enqueue", "api", "queue", "Enqueue job"],
      ["consume", "queue", "worker", "Consume"],
      ["result", "worker", "db", "Write result", "bottom", "right"],
    ],
  ),

  define(
    {
      id: "product-search",
      title: "From a product update to a search result",
      summary:
        "Keep a search index current without coupling search queries to the primary database.",
      category: "Data & messaging",
      difficulty: "Intermediate",
      learning: [
        "Primary store vs. search index",
        "Asynchronous indexing",
        "Eventual consistency",
      ],
      variants: [
        v("index", "Update and search", [
          s(
            "Update a product",
            "The Next.js interface submits an updated product to the API.",
            ["request"],
          ),
          s(
            "Save the source of truth",
            "The API commits the update to PostgreSQL.",
            ["write"],
            { nodes: { db: "success" } },
          ),
          s(
            "Schedule indexing",
            "An indexing worker reads pending changes. In production, a durable outbox or CDC stream avoids lost updates.",
            ["changes"],
          ),
          s(
            "Update the index",
            "The worker transforms the product into a search document and updates Elasticsearch.",
            ["index"],
            { nodes: { search: "success" }, metric: "Index refreshed" },
          ),
          s(
            "Search the catalog",
            "A later search request reaches the API, which queries the search index.",
            ["request", "query"],
          ),
          s(
            "Return matching products",
            "Elasticsearch returns ranked results. The index may briefly lag behind the primary store.",
            ["query"],
            { reverse: true, tone: "success" },
          ),
          s(
            "Show results",
            "The storefront renders the matching products.",
            ["request"],
            { reverse: true, tone: "success", nodes: { client: "success" } },
          ),
        ]),
      ],
    },
    [
      ["client", "nextjs", "Storefront", "Search & product updates", 0, 1],
      ["api", "nodejs", "Catalog API", "Writes & queries", 1, 1],
      ["db", "postgresql", "Product catalog", "Primary store", 2, 0],
      ["worker", "worker", "Indexer", "Pending changes", 3, 0],
      ["search", "elasticsearch", "Search index", "Ranked text queries", 2, 2],
    ],
    [
      ["request", "client", "api", "HTTPS"],
      ["write", "api", "db", "Write product"],
      ["changes", "db", "worker", "Pending changes"],
      ["index", "worker", "search", "Index document", "bottom", "right"],
      ["query", "api", "search", "Search query"],
    ],
  ),

  define(
    {
      id: "event-analytics",
      title: "Turn activity into insights",
      summary:
        "Collect browser events, stream them through Kafka, and aggregate a live dashboard.",
      category: "Data & messaging",
      difficulty: "Intermediate",
      learning: [
        "Partitioned event streams",
        "Consumer aggregation",
        "Duplicate-aware processing",
      ],
      variants: [
        v("stream", "Activity stream", [
          s(
            "Capture activity",
            "The frontend batches page views and product interactions for ingestion.",
            ["collect"],
          ),
          s(
            "Append events to Kafka",
            "The ingestion API appends events keyed by a stable identifier. Ordering is per partition, not across the whole topic.",
            ["append"],
            { metric: "Events appended" },
          ),
          s(
            "Consume the stream",
            "An analytics worker consumes a batch and groups events into time windows.",
            ["consume"],
          ),
          s(
            "Write aggregates",
            "The worker updates aggregate counters in PostgreSQL. Event IDs or transactional processing prevent duplicate counts.",
            ["aggregate"],
            { nodes: { db: "success" } },
          ),
          s(
            "Query the dashboard",
            "The dashboard reads aggregate results rather than scanning raw activity for every view.",
            ["dashboard"],
          ),
          s(
            "Show updated metrics",
            "The database returns the latest completed aggregates. The display is illustrative, not a production latency benchmark.",
            ["dashboard"],
            {
              reverse: true,
              tone: "success",
              nodes: { dashboard: "success" },
              metric: "Aggregate window updated",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "react", "Product frontend", "Page views & clicks", 0, 0],
      ["api", "api", "Ingestion API", "Validate & batch events", 1, 0],
      ["kafka", "kafka", "Activity topic", "Partitioned event log", 2, 0],
      ["worker", "worker", "Analytics consumer", "Windowed aggregation", 3, 0],
      ["db", "postgresql", "Analytics store", "Aggregate counters", 3, 2],
      [
        "dashboard",
        "react",
        "Analytics dashboard",
        "Read completed windows",
        1,
        2,
      ],
    ],
    [
      ["collect", "client", "api", "Event batch"],
      ["append", "api", "kafka", "Append"],
      ["consume", "kafka", "worker", "Consume"],
      ["aggregate", "worker", "db", "Upsert counters", "bottom", "top"],
      ["dashboard", "dashboard", "db", "Query metrics"],
    ],
  ),

  define(
    {
      id: "inventory-sync",
      title: "One sale, consistent stock views",
      summary:
        "Propagate an inventory change from the primary store to downstream views.",
      category: "Data & messaging",
      difficulty: "Intermediate",
      learning: [
        "Inventory events",
        "Eventual consistency",
        "Cache invalidation and versioning",
      ],
      variants: [
        v("sale", "Stock changes after a sale", [
          s(
            "Record the sale",
            "Laravel updates inventory in a database transaction.",
            ["sale"],
            { metric: "Stock: 10 → 9" },
          ),
          s(
            "Publish a durable stock event",
            "A publisher relays a committed stock change to Kafka. An outbox can make this hand-off recoverable.",
            ["event"],
          ),
          s(
            "Consume InventoryChanged",
            "A downstream catalog service consumes the event keyed by product ID.",
            ["consume"],
          ),
          s(
            "Refresh the cache",
            "The consumer updates or invalidates the cached stock view. Version checks prevent an older event from overwriting newer stock.",
            ["cache"],
            { nodes: { redis: "success" }, metric: "Cached stock updated" },
          ),
          s(
            "Request the current view",
            "The storefront asks the catalog service for the product's availability.",
            ["request", "cache"],
          ),
          s(
            "Display the new quantity",
            "The catalog returns the updated stock view. Checkout still validates against the authoritative inventory store.",
            ["request"],
            {
              reverse: true,
              tone: "success",
              nodes: { client: "success" },
              metric: "Stock view: 9",
            },
          ),
        ]),
      ],
    },
    [
      ["orders", "laravel", "Sales service", "Record completed sales", 0, 0],
      ["db", "postgresql", "Inventory", "Authoritative quantity", 1, 0],
      ["kafka", "kafka", "Stock events", "InventoryChanged", 2, 0],
      ["catalog", "nodejs", "Catalog service", "Consume & serve views", 2, 2],
      ["redis", "redis", "Availability cache", "Versioned stock view", 3, 2],
      ["client", "react", "Storefront", "Display availability", 0, 2],
    ],
    [
      ["sale", "orders", "db", "Commit sale"],
      ["event", "db", "kafka", "Outbox relay"],
      ["consume", "kafka", "catalog", "InventoryChanged", "bottom", "top"],
      ["cache", "catalog", "redis", "Refresh / read"],
      ["request", "client", "catalog", "Product availability"],
    ],
  ),

  define(
    {
      id: "webhook-delivery",
      title: "The same webhook, only one effect",
      summary: "Validate incoming events and make repeated delivery safe.",
      category: "Data & messaging",
      difficulty: "Intermediate",
      learning: [
        "Signature validation",
        "Idempotency keys",
        "Durable acknowledgement",
      ],
      variants: [
        v("first", "First delivery", [
          s(
            "An external event arrives",
            "A simulated sender posts a signed webhook through Nginx. No external service is contacted.",
            ["deliver"],
          ),
          s(
            "Verify the signature",
            "Express verifies the signature against the original request body before accepting the event.",
            ["route"],
          ),
          s(
            "Check the event identifier",
            "The API checks a deduplication key in Redis. This example omits the durable event ledger required for stronger delivery guarantees.",
            ["dedupe"],
            { metric: "New event ID" },
          ),
          s(
            "Queue the accepted event",
            "The API hands the event to RabbitMQ and waits for publisher confirmation before acknowledging receipt.",
            ["enqueue"],
          ),
          s(
            "Acknowledge receipt",
            "The sender receives a successful response and does not need to hold its connection open for processing.",
            ["route", "deliver"],
            { reverse: true, tone: "success", metric: "202 · Accepted" },
          ),
          s(
            "Process idempotently",
            "A worker consumes the event. The final business operation must still enforce idempotency because queue delivery may repeat.",
            ["consume"],
            { nodes: { worker: "success" } },
          ),
        ]),
        v("duplicate", "Duplicate delivery", [
          s(
            "The sender retries an event",
            "The same event ID arrives again after the sender failed to receive a previous acknowledgement.",
            ["deliver", "route"],
          ),
          s(
            "Recognize a completed event",
            "The API finds a previously completed deduplication key. In-flight and failed events need their own retry policy.",
            ["dedupe"],
            { nodes: { redis: "success" }, metric: "Duplicate event ID" },
          ),
          s(
            "Acknowledge without repeating",
            "The duplicate receives a successful acknowledgement but no second job is enqueued.",
            ["route", "deliver"],
            {
              reverse: true,
              tone: "success",
              nodes: { worker: "idle" },
              metric: "No duplicate side effect",
            },
          ),
        ]),
      ],
    },
    [
      ["sender", "api", "Webhook sender", "Simulated third party", 0, 1],
      ["gateway", "nginx", "Ingress", "HTTPS endpoint", 1, 1],
      ["api", "express", "Webhook API", "Verify & deduplicate", 2, 1],
      ["redis", "redis", "Event keys", "Deduplication cache", 3, 0],
      ["queue", "rabbitmq", "Accepted events", "Confirmed delivery", 3, 2],
      ["worker", "worker", "Event worker", "Idempotent operation", 4, 2],
    ],
    [
      ["deliver", "sender", "gateway", "POST webhook"],
      ["route", "gateway", "api", "Signed payload"],
      ["dedupe", "api", "redis", "Event ID lookup"],
      ["enqueue", "api", "queue", "Enqueue event"],
      ["consume", "queue", "worker", "Process"],
    ],
  ),

  define(
    {
      id: "cqrs-read-model",
      title: "Write once. Read a different model.",
      summary:
        "Separate command handling from a fast, eventually consistent read view.",
      category: "Data & messaging",
      difficulty: "Advanced",
      learning: ["CQRS", "Projection lag", "Rebuildable read models"],
      variants: [
        v("project", "Update and project", [
          s(
            "Submit a command",
            "The client submits a product update to the command side of the API.",
            ["command"],
          ),
          s(
            "Commit authoritative state",
            "The write model in PostgreSQL commits the change.",
            ["write"],
            { nodes: { db: "success" }, metric: "Write committed" },
          ),
          s(
            "Publish the committed change",
            "An outbox relay appends the change to Kafka. The read model has not caught up yet.",
            ["publish"],
            { nodes: { read: "waiting" }, metric: "Projection pending" },
          ),
          s(
            "Consume and project",
            "A projector consumes the event and transforms it into a query-oriented document.",
            ["consume"],
          ),
          s(
            "Update the read model",
            "The projector writes a versioned document into Elasticsearch and waits for it to be query-visible.",
            ["project"],
            { nodes: { read: "success" }, metric: "Read model caught up" },
          ),
          s(
            "Query the read side",
            "A subsequent query reads Elasticsearch rather than the command store.",
            ["query"],
          ),
          s(
            "Return the projected view",
            "The client receives the new representation. Replaying a retained event history can rebuild the projection.",
            ["query"],
            { reverse: true, tone: "success", nodes: { client: "success" } },
          ),
        ]),
      ],
    },
    [
      ["client", "react", "Client", "Commands & queries", 0, 1],
      ["api", "nestjs", "Command API", "Validate business changes", 1, 0],
      ["db", "postgresql", "Write model", "Authoritative state", 2, 0],
      ["kafka", "kafka", "Change stream", "Committed changes", 3, 0],
      ["worker", "worker", "Projector", "Build query documents", 3, 2],
      ["read", "elasticsearch", "Read model", "Optimized search view", 1, 2],
    ],
    [
      ["command", "client", "api", "Command"],
      ["write", "api", "db", "Transaction"],
      ["publish", "db", "kafka", "Outbox relay"],
      ["consume", "kafka", "worker", "Consume", "bottom", "top"],
      ["project", "worker", "read", "Project", "left", "right"],
      ["query", "client", "read", "Query"],
    ],
  ),
];
