# Smart Campus Operations Hub - Limitations and Future Enhancements

## Current Limitations

- **Availability windows (catalog-level) are simplified**  
  Resources have availability flag/status, but recurring weekly windows are not fully modeled.

- **Minimal analytics/reporting**  
  The system currently focuses on operations, not advanced KPIs or trend dashboards.

- **Attachment storage uses local disk**  
  Suitable for development, but not ideal for production durability and scaling.

- **Role assignment model is basic**  
  Role changes are direct; approval workflows for privilege elevation are not included.

- **Notification delivery is in-app only**  
  No email, SMS, or push integration yet.

## Recommended Next Enhancements

- **Advanced scheduling engine**
  - Add recurring availability windows
  - Add blackout periods and campus calendar integration
  - Add conflict explanation messages

- **Enterprise ticketing improvements**
  - SLA targets and breach alerts
  - Resolution notes template and root-cause tags
  - Escalation rules by priority and age

- **Professional notification channels**
  - Email and mobile push notifications
  - User preference settings per event type

- **Security and governance**
  - Optional MFA policy for admin/technician roles
  - Fine-grained permissions (RBAC + policy scopes)
  - Full audit export for compliance checks

- **Operational observability**
  - Health dashboards for booking load and ticket throughput
  - Performance telemetry and structured tracing

- **Production readiness**
  - Object storage for attachments (S3/GCS/Azure Blob)
  - Dockerized deployment and environment profiles
  - Automated integration/E2E test suite

