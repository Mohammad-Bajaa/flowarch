import { defineScenario as define, step as s, variant as v } from "../builders";

export const applications = [
  define(
    {
      id: "order-checkout",
      title: "From cart to confirmed order",
      summary: "Follow a checkout request into an event-driven order pipeline.",
      category: "Applications",
      difficulty: "Beginner",
      learning: [
        "Synchronous requests vs. asynchronous events",
        "Durable orders before publishing",
        "Background fulfillment",
      ],
      variants: [
        v("checkout", "Successful checkout", [
          s(
            "A customer checks out",
            "The storefront sends an HTTPS request to the API gateway.",
            ["request"],
          ),
          s(
            "Route to the order service",
            "Nginx forwards the request to the service responsible for checkout.",
            ["route"],
          ),
          s(
            "Commit the order",
            "The order service writes a pending order to PostgreSQL before emitting an event.",
            ["persist"],
            { nodes: { orders: "active" } },
          ),
          s(
            "Confirm the database write",
            "PostgreSQL acknowledges the transaction. The order can now be fulfilled.",
            ["persist"],
            { reverse: true, tone: "success", nodes: { db: "success" } },
          ),
          s(
            "Publish OrderCreated",
            "The service publishes an order event. A production design needs an outbox or equivalent to reliably bridge the database and broker.",
            ["publish"],
          ),
          s(
            "A worker picks up the event",
            "RabbitMQ delivers the event to a fulfillment worker independently of the web request.",
            ["consume"],
          ),
          s(
            "Acknowledge and return",
            "The worker acknowledges processing while the order service returns a confirmation through the gateway.",
            ["consume", "route"],
            {
              reverse: true,
              tone: "success",
              nodes: { worker: "success", orders: "success" },
            },
          ),
          s(
            "Order confirmed",
            "The customer sees confirmation. Fulfillment can continue without keeping the browser request open.",
            ["request"],
            {
              reverse: true,
              tone: "success",
              nodes: { client: "success" },
              metric: "Order confirmed",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "react", "Storefront", "Customer checkout", 0, 1],
      ["gateway", "nginx", "API gateway", "HTTPS & routing", 1, 1],
      ["orders", "nodejs", "Order service", "Checkout & order lifecycle", 2, 1],
      ["db", "postgresql", "Orders", "Durable transaction", 3, 0],
      ["broker", "rabbitmq", "Order events", "OrderCreated queue", 3, 2],
      ["worker", "worker", "Fulfillment worker", "Process & acknowledge", 4, 2],
    ],
    [
      ["request", "client", "gateway", "HTTPS"],
      ["route", "gateway", "orders", "POST /orders"],
      ["persist", "orders", "db", "INSERT order"],
      ["publish", "orders", "broker", "OrderCreated"],
      ["consume", "broker", "worker", "Deliver event"],
    ],
  ),

  define(
    {
      id: "session-authentication",
      title: "A session's first request",
      summary:
        "Sign in, create a session, and use it to access a protected resource.",
      category: "Applications",
      difficulty: "Beginner",
      learning: [
        "Credential verification",
        "Server-side sessions",
        "Expiry and unauthorized requests",
      ],
      variants: [
        v("valid", "Valid session", [
          s(
            "Submit credentials",
            "The Vue client sends credentials over an HTTPS connection.",
            ["login"],
          ),
          s(
            "Verify the account",
            "NestJS loads the stored password hash. Password verification belongs in the auth service; raw passwords are not stored in Redis.",
            ["account"],
          ),
          s(
            "Create a session",
            "After verification, the auth service writes an opaque session identifier with an expiry into Redis.",
            ["session"],
            { nodes: { auth: "success" }, metric: "Session created" },
          ),
          s(
            "Return a session cookie",
            "The browser receives an HttpOnly, Secure session cookie in this simplified flow.",
            ["login"],
            { reverse: true, tone: "success" },
          ),
          s(
            "Request protected data",
            "A later request sends the session cookie back to the API.",
            ["login"],
          ),
          s(
            "Resolve the session",
            "The API checks Redis for a valid, unexpired session before authorizing access.",
            ["session"],
          ),
          s(
            "Access granted",
            "An authorized response reaches the client.",
            ["login"],
            {
              reverse: true,
              tone: "success",
              nodes: { client: "success" },
              metric: "200 · Authorized",
            },
          ),
        ]),
        v("expired", "Expired session", [
          s(
            "Request with an old session",
            "The browser sends a session identifier that has already expired.",
            ["login"],
          ),
          s(
            "Session lookup misses",
            "Redis no longer contains the session. The API must not authorize the request.",
            ["session"],
            { nodes: { sessions: "waiting" }, metric: "Session expired" },
          ),
          s(
            "Ask the user to sign in",
            "The API responds with 401. Protected account data is not fetched.",
            ["login"],
            {
              reverse: true,
              tone: "error",
              nodes: { client: "waiting" },
              metric: "401 · Sign in again",
            },
          ),
        ]),
      ],
    },
    [
      ["client", "vue", "Web application", "Session cookie", 0, 1],
      ["auth", "nestjs", "Identity API", "Verify & authorize", 1, 1],
      ["accounts", "postgresql", "Accounts", "Password hashes", 2, 0],
      ["sessions", "redis", "Session store", "Opaque IDs & TTL", 2, 2],
    ],
    [
      ["login", "client", "auth", "HTTPS"],
      ["account", "auth", "accounts", "Account lookup"],
      ["session", "auth", "sessions", "Session lookup / write"],
    ],
  ),

  define(
    {
      id: "realtime-notifications",
      title: "One event. Every connected user.",
      summary:
        "Fan out a live notification across multiple application instances.",
      category: "Applications",
      difficulty: "Intermediate",
      learning: [
        "Redis Pub/Sub fan-out",
        "WebSocket connections",
        "Transient vs. durable delivery",
      ],
      variants: [
        v("broadcast", "Broadcast notification", [
          s(
            "An activity event arrives",
            "A background worker produces a new notification.",
            ["emit"],
          ),
          s(
            "Publish to subscribers",
            "Redis Pub/Sub sends the notification to both connected application instances. Pub/Sub does not retain messages for disconnected subscribers.",
            ["sub-a", "sub-b"],
            { metric: "2 subscribed instances" },
          ),
          s(
            "Push to open connections",
            "Each Node.js instance pushes the notification to the browsers connected to that instance.",
            ["user-a", "user-b"],
          ),
          s(
            "Notifications delivered",
            "Both online users receive the update. Offline delivery would require a durable store and a catch-up mechanism.",
            [],
            {
              nodes: { a: "success", b: "success" },
              metric: "2 online recipients",
            },
          ),
        ]),
      ],
    },
    [
      ["worker", "worker", "Activity worker", "New notification", 0, 1],
      ["redis", "redis", "Pub/Sub", "Live notification channel", 1, 1],
      ["socket-a", "nodejs", "Socket instance A", "Connected clients", 2, 0],
      ["socket-b", "nodejs", "Socket instance B", "Connected clients", 2, 2],
      ["a", "react", "User A", "Live browser connection", 3, 0],
      ["b", "react", "User B", "Live browser connection", 3, 2],
    ],
    [
      ["emit", "worker", "redis", "Publish"],
      ["sub-a", "redis", "socket-a", "Fan-out"],
      ["sub-b", "redis", "socket-b", "Fan-out"],
      ["user-a", "socket-a", "a", "WebSocket"],
      ["user-b", "socket-b", "b", "WebSocket"],
    ],
  ),

  define(
    {
      id: "live-chat",
      title: "A message across the room",
      summary:
        "Persist a chat message, then deliver it across WebSocket servers.",
      category: "Applications",
      difficulty: "Intermediate",
      learning: [
        "Durable chat history",
        "Multi-instance WebSockets",
        "Reconnect and history recovery",
      ],
      variants: [
        v("message", "Send a message", [
          s(
            "Send the message",
            "Alice sends a message over her existing WebSocket connection.",
            ["send"],
          ),
          s(
            "Store before delivery",
            "The chat server stores the message with a stable identifier in MongoDB.",
            ["store"],
          ),
          s(
            "Confirm persistence",
            "MongoDB acknowledges the write. A message ID lets clients deduplicate redeliveries.",
            ["store"],
            { reverse: true, tone: "success", nodes: { db: "success" } },
          ),
          s(
            "Notify the other instance",
            "The server publishes a live delivery event through Redis Pub/Sub.",
            ["pub"],
          ),
          s(
            "Forward to Bob's server",
            "Bob is connected to a different instance, which receives the event.",
            ["sub"],
          ),
          s(
            "Deliver the message",
            "Bob's server forwards the message through his open connection. MongoDB remains the source for reconnect history.",
            ["receive"],
            {
              tone: "success",
              nodes: { bob: "success" },
              metric: "Message delivered",
            },
          ),
        ]),
      ],
    },
    [
      ["alice", "vue", "Alice", "Sender", 0, 0],
      ["server-a", "nodejs", "Chat instance A", "Alice's connection", 1, 0],
      ["db", "mongodb", "Message history", "Durable message IDs", 2, 0],
      ["redis", "redis", "Chat channel", "Live delivery events", 1, 2],
      ["server-b", "nodejs", "Chat instance B", "Bob's connection", 2, 2],
      ["bob", "vue", "Bob", "Recipient", 3, 2],
    ],
    [
      ["send", "alice", "server-a", "WebSocket"],
      ["store", "server-a", "db", "Save message"],
      ["pub", "server-a", "redis", "Publish", "bottom", "top"],
      ["sub", "redis", "server-b", "Subscribe"],
      ["receive", "server-b", "bob", "WebSocket"],
    ],
  ),

  define(
    {
      id: "seat-reservation",
      title: "Two people. One last seat.",
      summary:
        "Watch competing requests meet a temporary hold and a database constraint.",
      category: "Applications",
      difficulty: "Advanced",
      learning: [
        "Temporary holds",
        "Database uniqueness as the final guard",
        "Hold expiry",
      ],
      variants: [
        v("race", "Competing reservations", [
          s(
            "Two customers choose A12",
            "Both browsers request the same seat at nearly the same time.",
            ["a-request", "b-request"],
          ),
          s(
            "Acquire a temporary hold",
            "Spring Boot asks Redis for an atomic, time-limited hold. Only one request acquires it.",
            ["hold"],
            { nodes: { locks: "active" }, metric: "Seat A12 · held by A" },
          ),
          s(
            "Decline the competing request",
            "The second request cannot acquire the hold and receives an unavailable response.",
            ["b-request"],
            {
              reverse: true,
              tone: "error",
              nodes: { b: "waiting" },
              metric: "Customer B · seat unavailable",
            },
          ),
          s(
            "Commit the reservation",
            "A database uniqueness constraint is the final protection against a double booking; the temporary lock alone is insufficient.",
            ["reserve"],
            { nodes: { db: "success" } },
          ),
          s(
            "Confirm and release the hold",
            "The API releases the hold using its ownership token and confirms customer A's reservation.",
            ["hold", "a-request"],
            {
              reverse: true,
              tone: "success",
              nodes: { a: "success", locks: "idle" },
              metric: "One confirmed reservation",
            },
          ),
        ]),
        v("expiry", "Customer abandons checkout", [
          s(
            "Customer A starts checkout",
            "A request reaches the booking API.",
            ["a-request"],
          ),
          s(
            "Create a temporary hold",
            "Redis holds A12 with an expiry while checkout is incomplete.",
            ["hold"],
            { nodes: { locks: "waiting" }, metric: "Hold active" },
          ),
          s(
            "Checkout is abandoned",
            "No reservation is committed. This wait is a compressed illustration of the hold timeout.",
            [],
            { durationMs: 3000, metric: "Waiting for hold expiry" },
          ),
          s(
            "The hold expires",
            "The expiry makes the seat eligible for another customer. The database is still checked when committing.",
            [],
            {
              nodes: { locks: "idle", a: "idle" },
              metric: "Seat A12 · available",
            },
          ),
          s(
            "Customer B reserves the seat",
            "The next request acquires its own hold and commits a unique reservation.",
            ["b-request", "hold", "reserve"],
            {
              nodes: { b: "success", db: "success" },
              metric: "Customer B · confirmed",
            },
          ),
        ]),
      ],
    },
    [
      ["a", "react", "Customer A", "Seat A12", 0, 0],
      ["b", "react", "Customer B", "Seat A12", 0, 2],
      ["booking", "springboot", "Booking API", "Hold & reserve", 1, 1],
      ["locks", "redis", "Temporary holds", "Atomic key with expiry", 2, 0],
      ["db", "postgresql", "Reservations", "Unique seat constraint", 2, 2],
    ],
    [
      ["a-request", "a", "booking", "Reserve A12"],
      ["b-request", "b", "booking", "Reserve A12"],
      ["hold", "booking", "locks", "Acquire / release hold"],
      ["reserve", "booking", "db", "Commit reservation"],
    ],
  ),

  define(
    {
      id: "dashboard-aggregation",
      title: "One dashboard, three services",
      summary:
        "Fan out a request and assemble one response from independent services.",
      category: "Applications",
      difficulty: "Intermediate",
      learning: [
        "Backend-for-frontend aggregation",
        "Parallel service calls",
        "Partial failure handling",
      ],
      variants: [
        v("complete", "Complete response", [
          s(
            "Open the dashboard",
            "Angular requests a dashboard view from an aggregation API.",
            ["request"],
          ),
          s(
            "Fetch independent sections",
            "The API calls account and order services in parallel.",
            ["accounts", "orders"],
            { metric: "Parallel requests" },
          ),
          s("Load the backing data", "Each service reads its own data store.", [
            "account-db",
            "order-db",
          ]),
          s(
            "Collect the results",
            "The services return their sections to the aggregator.",
            ["accounts", "orders"],
            { reverse: true, tone: "success" },
          ),
          s(
            "Render one composed view",
            "The API combines the sections into a single response for the dashboard.",
            ["request"],
            {
              reverse: true,
              tone: "success",
              nodes: { ui: "success" },
              metric: "Dashboard ready",
            },
          ),
        ]),
        v("partial", "One service times out", [
          s(
            "Request the dashboard",
            "The client requests the same composed view.",
            ["request"],
          ),
          s(
            "Fan out the calls",
            "Both services are queried with bounded timeouts.",
            ["accounts", "orders"],
          ),
          s(
            "Orders are unavailable",
            "The order service times out while the account service succeeds.",
            ["accounts"],
            {
              reverse: true,
              tone: "success",
              nodes: { order: "error" },
              metric: "Orders section unavailable",
            },
          ),
          s(
            "Return a partial dashboard",
            "The response explicitly marks the orders section unavailable instead of presenting missing values as valid data.",
            ["request"],
            {
              reverse: true,
              nodes: { ui: "waiting" },
              metric: "Partial response",
            },
          ),
        ]),
      ],
    },
    [
      ["ui", "angular", "Dashboard", "Account & order overview", 0, 1],
      ["api", "api", "Aggregation API", "Compose response", 1, 1],
      ["account", "nestjs", "Account service", "Profile section", 2, 0],
      ["order", "springboot", "Order service", "Recent orders section", 2, 2],
      ["pg", "postgresql", "Account data", "Profiles", 3, 0],
      ["mongo", "mongodb", "Order data", "Order documents", 3, 2],
    ],
    [
      ["request", "ui", "api", "GET /dashboard"],
      ["accounts", "api", "account", "Profile"],
      ["orders", "api", "order", "Orders"],
      ["account-db", "account", "pg", "Read"],
      ["order-db", "order", "mongo", "Read"],
    ],
  ),
];
