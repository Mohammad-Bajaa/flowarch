import type { CaseStudy } from "./model";

export const operationalEventsCase: CaseStudy = {
  id: "operational-events",
  title: "Operational Event Lifecycle",
  subtitle: "From event registration to accountable actions and controlled closure.",
  cardSummary: "Risk-led review, department-specific actions and threaded notifications, with closure guarded by every required action.",
  context: "Branch and Head Office operations at Shams",
  role: "Event workflow, departmental follow-up and notification rules",
  contributionLabel: "IMPLEMENTATION SCOPE",
  contribution: "The implementation covers event registration, location validation, Risk recommendations and assignment, department action submission and revision, closure checks, recipient resolution and threaded email notifications.",
  problemTitle: "Coordinate an event across multiple owners.",
  problem: "An operational event can involve its creator, the originating branch or department, Head Office Risk, Operations, CEO and several assigned departments. The workflow must keep those parties informed while making each department's required action explicit.",
  challengeTitle: "Notify the right people and close only when the work is complete.",
  challenge: "Event status, each department's workflow and mail delivery are separate concerns. Submitted actions can be returned by Risk, repeated saves must not resend unchanged notifications, and a mail failure must not undo the underlying operation.",
  decisions: [
    { title: "One workflow per assigned department", description: "First assignment moves Pending to Under Review. Newly added departments receive separate request emails; saving existing assignments does not resend them. Submitted and Rejected belong to department workflows, not the event status." },
    { title: "Guard the transition to Closed", description: "Every assigned department needs action text, no department workflow may remain Rejected, and all required work must be complete. Closed events cannot be edited." },
    { title: "Resolve recipients and thread notifications", description: "Active-account, branch, department and View/Edit rules determine recipients. Valid email addresses are deduplicated case-insensitively. Message-ID, In-Reply-To and References connect the creation, assignment, action and closure messages." },
  ],
  outcomeTitle: "What the implemented workflow enforces.",
  outcomes: [
    "Department-specific ownership with the action author and submission date recorded.",
    "Closure blocked by missing actions or a Risk-returned workflow.",
    "Notifications on new assignment, changed action text and the actual closure transition.",
    "Saved events, assignments and actions survive mail-delivery failures; errors are logged.",
  ],
  scale: "Events originating in branches or Head Office, with multiple assigned departments.",
  technologies: ["Direct email delivery", "Role-based access", "Email threading headers", "JPG / PNG / PDF attachments", "Per-department workflows", "Application error logging"],
  stackTitle: "Documented implementation mechanisms.",
  stackNote: "The supplied project description specifies workflow and email behavior. Its application framework, database and mail provider have not been specified.",
  notes: [
    { title: "Risk return has no separate email", description: "A Risk comment marks that department's workflow Rejected and requires revision. In the current implementation, this return does not send its own email; a changed resubmission does." },
    { title: "Department mail mapping is incomplete", description: "Assignable departments include Business Development and Risk. The mail service maps IT, Admin, Operation, Finance and Safety and Security. Business Development still needs its mapping; Head Office Risk already receives the base notifications." },
    { title: "Email delivery and access are independent", description: "CEO receives lifecycle messages but does not automatically gain access to all events. Head Office Operations can view all events with View Operational Event. A mail failure is logged and does not roll back the saved operation; delivery is direct, without a queue." },
  ],
};
