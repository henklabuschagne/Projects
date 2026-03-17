export interface WorkItem {
  id: string;
  title: string;
  status: string;
  assignee: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  startDate: string; // ISO date
  endDate: string;
  progress: number; // 0-100
  type: string;
  description: string;
  tags: string[];
  dependencies: string[];
  milestone?: boolean;
  billableHours?: number;
  estimatedHours?: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // ISO date
  endDate?: string;
  time?: string;
  type: "task" | "meeting" | "deadline" | "milestone" | "review" | "launch" | "deployment" | "event";
  assignee: string;
  color?: string;
  description?: string;
}

// Helper: generate date string offset from today
function d(offset: number): string {
  const date = new Date(2026, 2, 10); // March 10, 2026 (today)
  date.setDate(date.getDate() + offset);
  return date.toISOString().split("T")[0];
}

export const DEPARTMENT_WORK_ITEMS: Record<string, WorkItem[]> = {
  // ── Sales ──
  "dept-1": [
    { id: "s1", title: "Acme Corp Enterprise Deal", status: "Proposal", assignee: "Sarah M.", priority: "High", startDate: d(-14), endDate: d(7), progress: 65, type: "Opportunity", description: "Enterprise-wide SaaS deployment for 2,000 seats", tags: ["Enterprise", "$500K+"], dependencies: [], estimatedHours: 40 },
    { id: "s2", title: "TechStart SaaS Upgrade", status: "Negotiation", assignee: "Mike R.", priority: "High", startDate: d(-7), endDate: d(14), progress: 45, type: "Opportunity", description: "Migration from competitor platform, 350 users", tags: ["Migration", "Mid-Market"], dependencies: [], estimatedHours: 24 },
    { id: "s3", title: "Global Retail Expansion", status: "Qualified", assignee: "Lisa T.", priority: "Medium", startDate: d(-3), endDate: d(21), progress: 20, type: "Opportunity", description: "APAC region expansion, multi-country rollout", tags: ["International", "Retail"], dependencies: [], estimatedHours: 60 },
    { id: "s4", title: "FinanceHub Integration", status: "New Lead", assignee: "Tom B.", priority: "Low", startDate: d(0), endDate: d(30), progress: 5, type: "Lead", description: "Inbound lead from webinar, fintech vertical", tags: ["Fintech", "Inbound"], dependencies: [], estimatedHours: 8 },
    { id: "s5", title: "HealthCare Pro Renewal", status: "Won", assignee: "Sarah M.", priority: "High", startDate: d(-30), endDate: d(-2), progress: 100, type: "Renewal", description: "3-year renewal with 20% expansion", tags: ["Healthcare", "Renewal"], dependencies: [], estimatedHours: 16 },
    { id: "s6", title: "LogiTech Supply Chain Deal", status: "Qualified", assignee: "Mike R.", priority: "Medium", startDate: d(-5), endDate: d(18), progress: 30, type: "Opportunity", description: "Supply chain optimization platform deal", tags: ["Logistics", "Mid-Market"], dependencies: ["s1"], estimatedHours: 32 },
    { id: "s7", title: "EduPlatform Campus License", status: "Proposal", assignee: "Lisa T.", priority: "Medium", startDate: d(-10), endDate: d(10), progress: 55, type: "Opportunity", description: "University campus-wide license agreement", tags: ["Education", "Enterprise"], dependencies: [], estimatedHours: 20 },
    { id: "s8", title: "Meridian Group Discovery Call", status: "New Lead", assignee: "Tom B.", priority: "Low", startDate: d(2), endDate: d(15), progress: 0, type: "Lead", description: "Initial discovery for manufacturing vertical", tags: ["Manufacturing"], dependencies: [], estimatedHours: 4 },
    { id: "s9", title: "CloudFirst Partnership Proposal", status: "Negotiation", assignee: "Sarah M.", priority: "High", startDate: d(-12), endDate: d(5), progress: 75, type: "Partnership", description: "Co-sell partnership with cloud infrastructure provider", tags: ["Partnership", "Strategic"], dependencies: [], estimatedHours: 28 },
    { id: "s10", title: "Q2 Revenue Target Planning", status: "Qualified", assignee: "Sarah M.", priority: "Critical", startDate: d(-2), endDate: d(3), progress: 40, type: "Planning", description: "Quarterly target setting and territory assignment", tags: ["Internal", "Planning"], dependencies: [], milestone: true, estimatedHours: 12 },
  ],

  // ── Marketing ──
  "dept-2": [
    { id: "m1", title: "Q1 Product Launch Campaign", status: "In Progress", assignee: "James P.", priority: "High", startDate: d(-21), endDate: d(7), progress: 70, type: "Campaign", description: "Multi-channel launch campaign for new analytics module", tags: ["Launch", "Product"], dependencies: [], estimatedHours: 120 },
    { id: "m2", title: "Brand Refresh Deliverables", status: "Review", assignee: "Amy K.", priority: "Medium", startDate: d(-14), endDate: d(3), progress: 85, type: "Design", description: "Updated brand guidelines, logo variants, color system", tags: ["Brand", "Design"], dependencies: [], estimatedHours: 80 },
    { id: "m3", title: "Social Media Strategy Q2", status: "Planning", assignee: "Chris L.", priority: "Medium", startDate: d(0), endDate: d(14), progress: 15, type: "Strategy", description: "Content calendar and channel strategy for Q2", tags: ["Social", "Strategy"], dependencies: ["m1"], estimatedHours: 40 },
    { id: "m4", title: "Email Nurture Series", status: "Approved", assignee: "Diana F.", priority: "Low", startDate: d(-7), endDate: d(21), progress: 50, type: "Content", description: "12-email drip campaign for trial users", tags: ["Email", "Nurture"], dependencies: [], estimatedHours: 32 },
    { id: "m5", title: "Conference Booth Design", status: "Live", assignee: "Amy K.", priority: "High", startDate: d(-28), endDate: d(-1), progress: 95, type: "Event", description: "SaaS Connect 2026 booth design and collateral", tags: ["Event", "Design"], dependencies: [], estimatedHours: 60 },
    { id: "m6", title: "Customer Story: Acme Corp", status: "In Progress", assignee: "Chris L.", priority: "Medium", startDate: d(-5), endDate: d(10), progress: 35, type: "Content", description: "Video testimonial and written case study", tags: ["Case Study", "Video"], dependencies: ["m2"], estimatedHours: 24 },
    { id: "m7", title: "SEO Content Refresh", status: "Planning", assignee: "Diana F.", priority: "Low", startDate: d(3), endDate: d(25), progress: 0, type: "Content", description: "Update top 20 blog posts for SEO optimization", tags: ["SEO", "Content"], dependencies: [], estimatedHours: 48 },
    { id: "m8", title: "Webinar: Platform Deep Dive", status: "In Progress", assignee: "James P.", priority: "High", startDate: d(-3), endDate: d(4), progress: 60, type: "Event", description: "Live webinar with product demo and Q&A", tags: ["Webinar", "Product"], dependencies: [], milestone: true, estimatedHours: 16 },
    { id: "m9", title: "Partner Co-Marketing Kit", status: "Review", assignee: "Amy K.", priority: "Medium", startDate: d(-10), endDate: d(2), progress: 80, type: "Design", description: "Co-branded materials for channel partners", tags: ["Partner", "Design"], dependencies: [], estimatedHours: 36 },
    { id: "m10", title: "Annual Report Design", status: "Planning", assignee: "Amy K.", priority: "High", startDate: d(5), endDate: d(35), progress: 0, type: "Design", description: "2025 annual report layout and infographics", tags: ["Design", "Report"], dependencies: ["m2"], estimatedHours: 64 },
  ],

  // ── Business Development ──
  "dept-3": [
    { id: "b1", title: "AWS Partnership Initiative", status: "Active", assignee: "Alex R.", priority: "High", startDate: d(-21), endDate: d(14), progress: 55, type: "Partnership", description: "Strategic partnership for marketplace listing and co-sell", tags: ["AWS", "Strategic"], dependencies: [], estimatedHours: 80 },
    { id: "b2", title: "APAC Market Entry Plan", status: "Exploring", assignee: "Nina W.", priority: "High", startDate: d(-7), endDate: d(30), progress: 25, type: "Market Initiative", description: "Market research and partner identification for APAC expansion", tags: ["APAC", "Expansion"], dependencies: [], estimatedHours: 120 },
    { id: "b3", title: "Channel Partner Program v2", status: "Proposal", assignee: "Alex R.", priority: "Medium", startDate: d(-14), endDate: d(7), progress: 70, type: "Program", description: "Revamped partner program with tiered benefits", tags: ["Channel", "Program"], dependencies: ["b1"], estimatedHours: 60 },
    { id: "b4", title: "Vertical Strategy: Healthcare", status: "Identified", assignee: "Marcus T.", priority: "Medium", startDate: d(0), endDate: d(45), progress: 10, type: "Strategy", description: "Industry-specific GTM strategy for healthcare vertical", tags: ["Healthcare", "Strategy"], dependencies: [], estimatedHours: 40 },
    { id: "b5", title: "Integration Partner Onboarding", status: "Active", assignee: "Nina W.", priority: "Low", startDate: d(-10), endDate: d(5), progress: 80, type: "Onboarding", description: "Onboard 3 new integration partners to ecosystem", tags: ["Integration", "Ecosystem"], dependencies: [], estimatedHours: 24 },
    { id: "b6", title: "Strategic Growth Board Presentation", status: "Proposal", assignee: "Alex R.", priority: "Critical", startDate: d(-3), endDate: d(2), progress: 60, type: "Presentation", description: "Quarterly board presentation on growth initiatives", tags: ["Board", "Quarterly"], dependencies: [], milestone: true, estimatedHours: 16 },
    { id: "b7", title: "Competitor Analysis Report", status: "Exploring", assignee: "Marcus T.", priority: "Medium", startDate: d(-5), endDate: d(12), progress: 40, type: "Research", description: "Deep competitive landscape analysis for enterprise segment", tags: ["Research", "Competitive"], dependencies: [], estimatedHours: 32 },
    { id: "b8", title: "Reseller Network Expansion", status: "Identified", assignee: "Nina W.", priority: "Low", startDate: d(5), endDate: d(40), progress: 0, type: "Initiative", description: "Identify and recruit resellers in underserved regions", tags: ["Reseller", "Expansion"], dependencies: ["b3"], estimatedHours: 50 },
  ],

  // ── Client Services ──
  "dept-4": [
    { id: "c1", title: "Acme Corp Health Review", status: "In Progress", assignee: "Maria C.", priority: "High", startDate: d(-7), endDate: d(7), progress: 50, type: "Health Check", description: "Quarterly health review with executive sponsors", tags: ["Enterprise", "Health"], dependencies: [], estimatedHours: 20, billableHours: 12 },
    { id: "c2", title: "TechStart Renewal Prep", status: "Open", assignee: "John D.", priority: "High", startDate: d(-3), endDate: d(14), progress: 20, type: "Renewal", description: "Prepare renewal proposal with usage analytics", tags: ["Renewal", "Q2"], dependencies: [], estimatedHours: 16, billableHours: 8 },
    { id: "c3", title: "GlobalRetail Escalation", status: "Waiting", assignee: "Maria C.", priority: "Critical", startDate: d(-5), endDate: d(1), progress: 70, type: "Escalation", description: "Performance issue affecting checkout module", tags: ["Escalation", "P1"], dependencies: [], estimatedHours: 12, billableHours: 12 },
    { id: "c4", title: "HealthCare Pro Onboarding Follow-up", status: "Resolved", assignee: "Kate W.", priority: "Medium", startDate: d(-14), endDate: d(-1), progress: 100, type: "Follow-up", description: "Post-onboarding check-in and optimization review", tags: ["Onboarding", "Healthcare"], dependencies: [], estimatedHours: 8, billableHours: 6 },
    { id: "c5", title: "FinanceHub Quarterly Review", status: "Open", assignee: "John D.", priority: "Low", startDate: d(5), endDate: d(12), progress: 0, type: "Review", description: "Scheduled quarterly business review", tags: ["QBR", "Fintech"], dependencies: [], estimatedHours: 8, billableHours: 4 },
    { id: "c6", title: "Multi-Account Retention Program", status: "In Progress", assignee: "Maria C.", priority: "High", startDate: d(-10), endDate: d(20), progress: 35, type: "Program", description: "Proactive retention plan for at-risk accounts", tags: ["Retention", "Program"], dependencies: [], estimatedHours: 40, billableHours: 0 },
    { id: "c7", title: "LogiTech Training Sessions", status: "Open", assignee: "Kate W.", priority: "Medium", startDate: d(2), endDate: d(10), progress: 10, type: "Training", description: "Advanced platform training for logistics team", tags: ["Training", "Logistics"], dependencies: [], estimatedHours: 16, billableHours: 16 },
    { id: "c8", title: "NPS Survey Analysis", status: "In Progress", assignee: "John D.", priority: "Medium", startDate: d(-4), endDate: d(3), progress: 55, type: "Analysis", description: "Analyze Q1 NPS results and create action plan", tags: ["NPS", "Analytics"], dependencies: [], estimatedHours: 12, billableHours: 0 },
    { id: "c9", title: "EduPlatform Success Plan", status: "Open", assignee: "Kate W.", priority: "Low", startDate: d(7), endDate: d(28), progress: 0, type: "Success Plan", description: "90-day success plan for new education client", tags: ["Education", "Onboarding"], dependencies: ["c2"], estimatedHours: 24, billableHours: 20 },
    { id: "c10", title: "Client Advisory Board Meeting", status: "In Progress", assignee: "Maria C.", priority: "High", startDate: d(-2), endDate: d(5), progress: 40, type: "Meeting", description: "Bi-annual advisory board with top 10 clients", tags: ["Advisory", "Strategic"], dependencies: [], milestone: true, estimatedHours: 20, billableHours: 0 },
  ],

  // ── Implementation ──
  "dept-5": [
    { id: "i1", title: "Acme Corp Deployment Phase 3", status: "In Progress", assignee: "David K.", priority: "High", startDate: d(-14), endDate: d(14), progress: 45, type: "Project", description: "Final deployment phase: reporting module and dashboards", tags: ["Enterprise", "Phase 3"], dependencies: [], estimatedHours: 200, billableHours: 120 },
    { id: "i2", title: "TechStart Migration", status: "Not Started", assignee: "Paul S.", priority: "Medium", startDate: d(3), endDate: d(35), progress: 0, type: "Migration", description: "Full data migration from legacy system", tags: ["Migration", "Data"], dependencies: ["i1"], estimatedHours: 160, billableHours: 140 },
    { id: "i3", title: "GlobalRetail Phase 2 - Inventory", status: "Review", assignee: "Nina R.", priority: "High", startDate: d(-21), endDate: d(3), progress: 85, type: "Project", description: "Inventory management module configuration", tags: ["Retail", "Inventory"], dependencies: [], estimatedHours: 120, billableHours: 100 },
    { id: "i4", title: "HealthCare Pro Training Program", status: "Complete", assignee: "David K.", priority: "Medium", startDate: d(-28), endDate: d(-7), progress: 100, type: "Training", description: "Admin and end-user training across 3 locations", tags: ["Training", "Healthcare"], dependencies: [], estimatedHours: 40, billableHours: 40 },
    { id: "i5", title: "FinanceHub Go-Live Readiness", status: "Blocked", assignee: "Paul S.", priority: "Critical", startDate: d(-7), endDate: d(7), progress: 60, type: "Go-Live", description: "Pre-go-live checklist and environment validation", tags: ["Go-Live", "Blocked"], dependencies: ["i3"], estimatedHours: 48, billableHours: 40 },
    { id: "i6", title: "Acme Corp SSO Integration", status: "In Progress", assignee: "Nina R.", priority: "High", startDate: d(-5), endDate: d(8), progress: 30, type: "Integration", description: "SAML SSO setup with Acme's identity provider", tags: ["SSO", "Security"], dependencies: ["i1"], estimatedHours: 32, billableHours: 32 },
    { id: "i7", title: "LogiTech Warehouse Module", status: "Not Started", assignee: "David K.", priority: "Medium", startDate: d(7), endDate: d(42), progress: 0, type: "Project", description: "Custom warehouse management configuration", tags: ["Logistics", "Custom"], dependencies: ["i2"], estimatedHours: 180, billableHours: 160 },
    { id: "i8", title: "EduPlatform Initial Setup", status: "In Progress", assignee: "Paul S.", priority: "Medium", startDate: d(-3), endDate: d(18), progress: 20, type: "Setup", description: "Tenant setup, user provisioning, and base config", tags: ["Education", "Setup"], dependencies: [], estimatedHours: 60, billableHours: 50 },
    { id: "i9", title: "GlobalRetail Data Migration", status: "In Progress", assignee: "Nina R.", priority: "High", startDate: d(-10), endDate: d(5), progress: 65, type: "Migration", description: "Product catalog and customer data migration", tags: ["Migration", "Retail"], dependencies: ["i3"], estimatedHours: 80, billableHours: 72 },
    { id: "i10", title: "Quarterly Capacity Planning", status: "Review", assignee: "David K.", priority: "High", startDate: d(-4), endDate: d(1), progress: 80, type: "Planning", description: "Resource allocation for Q2 implementation projects", tags: ["Planning", "Internal"], dependencies: [], milestone: true, estimatedHours: 8, billableHours: 0 },
    { id: "i11", title: "Acme Corp UAT Coordination", status: "Not Started", assignee: "Paul S.", priority: "High", startDate: d(10), endDate: d(20), progress: 0, type: "Testing", description: "User acceptance testing coordination and sign-off", tags: ["UAT", "Testing"], dependencies: ["i1", "i6"], estimatedHours: 40, billableHours: 32 },
    { id: "i12", title: "Change Request: FinanceHub Custom Reports", status: "In Progress", assignee: "Nina R.", priority: "Medium", startDate: d(-2), endDate: d(12), progress: 25, type: "Change Request", description: "4 custom financial reports requested post-SOW", tags: ["CR", "Reports"], dependencies: ["i5"], estimatedHours: 36, billableHours: 36 },
  ],

  // ── Product ──
  "dept-6": [
    { id: "p1", title: "Analytics Dashboard v2", status: "Development", assignee: "Lisa Z.", priority: "High", startDate: d(-21), endDate: d(7), progress: 65, type: "Feature", description: "Redesigned analytics with real-time data and custom widgets", tags: ["Analytics", "v2"], dependencies: [], estimatedHours: 240 },
    { id: "p2", title: "API Rate Limiting", status: "Testing", assignee: "Kevin M.", priority: "High", startDate: d(-14), endDate: d(2), progress: 80, type: "Feature", description: "Configurable rate limiting for public API endpoints", tags: ["API", "Security"], dependencies: [], estimatedHours: 80 },
    { id: "p3", title: "Mobile App: Notifications", status: "Design", assignee: "Priya S.", priority: "Medium", startDate: d(-5), endDate: d(14), progress: 30, type: "Feature", description: "Push notification system for mobile applications", tags: ["Mobile", "Notifications"], dependencies: [], estimatedHours: 120 },
    { id: "p4", title: "Workflow Automation Engine", status: "Discovery", assignee: "Lisa Z.", priority: "Critical", startDate: d(0), endDate: d(60), progress: 10, type: "Epic", description: "No-code workflow builder with triggers and actions", tags: ["Automation", "Epic"], dependencies: ["p1"], estimatedHours: 400 },
    { id: "p5", title: "Performance Optimization Sprint", status: "Development", assignee: "Kevin M.", priority: "High", startDate: d(-7), endDate: d(7), progress: 50, type: "Enhancement", description: "Page load optimization targeting <2s load time", tags: ["Performance", "Sprint"], dependencies: [], estimatedHours: 80 },
    { id: "p6", title: "Bug: Export CSV Encoding", status: "Development", assignee: "Priya S.", priority: "Medium", startDate: d(-2), endDate: d(2), progress: 60, type: "Bug", description: "UTF-8 encoding issue in CSV exports with special characters", tags: ["Bug", "Export"], dependencies: [], estimatedHours: 8 },
    { id: "p7", title: "Release 4.2 Planning", status: "Backlog", assignee: "Lisa Z.", priority: "High", startDate: d(5), endDate: d(12), progress: 0, type: "Planning", description: "Feature prioritization and sprint planning for v4.2", tags: ["Release", "Planning"], dependencies: ["p2"], milestone: true, estimatedHours: 16 },
    { id: "p8", title: "SSO Enhancement: OIDC Support", status: "Backlog", assignee: "Kevin M.", priority: "Medium", startDate: d(10), endDate: d(28), progress: 0, type: "Feature", description: "Add OpenID Connect support alongside existing SAML", tags: ["SSO", "Auth"], dependencies: [], estimatedHours: 60 },
    { id: "p9", title: "User Research: Enterprise Admin", status: "Discovery", assignee: "Priya S.", priority: "Medium", startDate: d(-3), endDate: d(10), progress: 25, type: "Research", description: "Interview enterprise admins on configuration pain points", tags: ["Research", "UX"], dependencies: [], estimatedHours: 24 },
    { id: "p10", title: "Accessibility Audit & Fixes", status: "Design", assignee: "Kevin M.", priority: "High", startDate: d(1), endDate: d(20), progress: 5, type: "Enhancement", description: "WCAG 2.1 AA compliance audit and remediation", tags: ["A11y", "Compliance"], dependencies: [], estimatedHours: 100 },
  ],

  // ── Support ──
  "dept-7": [
    { id: "t1", title: "Critical: Payment Processing Down", status: "In Progress", assignee: "Tom B.", priority: "Critical", startDate: d(-1), endDate: d(0), progress: 70, type: "Ticket", description: "Payment gateway returning 500 errors for Stripe integration", tags: ["P0", "Payment"], dependencies: [], estimatedHours: 8 },
    { id: "t2", title: "Dashboard Loading Slowly", status: "Triaged", assignee: "Rachel K.", priority: "High", startDate: d(-2), endDate: d(3), progress: 20, type: "Ticket", description: "Reports dashboard takes >10s to load with large datasets", tags: ["Performance", "P1"], dependencies: [], estimatedHours: 12 },
    { id: "t3", title: "User Permission Bug", status: "In Progress", assignee: "Sam L.", priority: "High", startDate: d(-3), endDate: d(1), progress: 60, type: "Bug Report", description: "Custom role permissions not applying to sub-projects", tags: ["Permissions", "Bug"], dependencies: [], estimatedHours: 6 },
    { id: "t4", title: "Feature Request: Bulk Import", status: "New", assignee: "Tom B.", priority: "Medium", startDate: d(0), endDate: d(14), progress: 0, type: "Feature Request", description: "Customer requests bulk CSV import for contacts", tags: ["Import", "Feature"], dependencies: [], estimatedHours: 4 },
    { id: "t5", title: "SSO Login Loop", status: "Waiting", assignee: "Rachel K.", priority: "High", startDate: d(-4), endDate: d(2), progress: 45, type: "Ticket", description: "SAML SSO redirect loop for Okta-configured tenants", tags: ["SSO", "P1"], dependencies: [], estimatedHours: 10 },
    { id: "t6", title: "Knowledge Base: API Docs Update", status: "In Progress", assignee: "Sam L.", priority: "Low", startDate: d(-7), endDate: d(7), progress: 40, type: "Documentation", description: "Update API documentation for v4.1 endpoints", tags: ["Docs", "API"], dependencies: [], estimatedHours: 20 },
    { id: "t7", title: "Escalation: Acme Data Loss Claim", status: "In Progress", assignee: "Tom B.", priority: "Critical", startDate: d(-2), endDate: d(3), progress: 30, type: "Escalation", description: "Customer reports missing data after scheduled maintenance", tags: ["Escalation", "Data"], dependencies: ["t1"], estimatedHours: 16 },
    { id: "t8", title: "Onboarding: Self-Service Guide", status: "Resolved", assignee: "Rachel K.", priority: "Medium", startDate: d(-10), endDate: d(-2), progress: 100, type: "Documentation", description: "Interactive self-service onboarding guide for new users", tags: ["Onboarding", "Guide"], dependencies: [], estimatedHours: 24 },
    { id: "t9", title: "Monthly SLA Report", status: "New", assignee: "Sam L.", priority: "Medium", startDate: d(1), endDate: d(5), progress: 0, type: "Report", description: "Compile February SLA compliance report for enterprise clients", tags: ["SLA", "Report"], dependencies: [], estimatedHours: 8 },
    { id: "t10", title: "Integration: Slack Webhook Failure", status: "Triaged", assignee: "Rachel K.", priority: "Medium", startDate: d(-1), endDate: d(4), progress: 15, type: "Ticket", description: "Slack webhook notifications failing for custom events", tags: ["Integration", "Slack"], dependencies: [], estimatedHours: 6 },
  ],

  // ── DevOps ──
  "dept-8": [
    { id: "d1", title: "Kubernetes Cluster Upgrade", status: "In Progress", assignee: "Ryan F.", priority: "High", startDate: d(-5), endDate: d(5), progress: 50, type: "Maintenance", description: "Upgrade production k8s cluster from 1.28 to 1.30", tags: ["K8s", "Upgrade"], dependencies: [], estimatedHours: 40 },
    { id: "d2", title: "CI/CD Pipeline Optimization", status: "In Progress", assignee: "Elena V.", priority: "Medium", startDate: d(-10), endDate: d(7), progress: 65, type: "Improvement", description: "Reduce build times from 12min to under 5min", tags: ["CI/CD", "Performance"], dependencies: [], estimatedHours: 60 },
    { id: "d3", title: "Production Deployment: v4.1.3", status: "Planned", assignee: "Ryan F.", priority: "High", startDate: d(2), endDate: d(3), progress: 0, type: "Deployment", description: "Hotfix deployment for payment processing and SSO fixes", tags: ["Release", "Hotfix"], dependencies: ["d1"], milestone: true, estimatedHours: 8 },
    { id: "d4", title: "Database Backup Automation", status: "Complete", assignee: "Elena V.", priority: "High", startDate: d(-14), endDate: d(-3), progress: 100, type: "Automation", description: "Automated cross-region backup with 15-min RPO", tags: ["Database", "Backup"], dependencies: [], estimatedHours: 32 },
    { id: "d5", title: "Security Patch: OpenSSL", status: "In Progress", assignee: "Ryan F.", priority: "Critical", startDate: d(-1), endDate: d(1), progress: 40, type: "Security", description: "Critical OpenSSL vulnerability patch across all services", tags: ["Security", "Critical"], dependencies: [], estimatedHours: 12 },
    { id: "d6", title: "Monitoring Dashboard Overhaul", status: "In Progress", assignee: "Elena V.", priority: "Medium", startDate: d(-7), endDate: d(10), progress: 35, type: "Improvement", description: "New Grafana dashboards with SLI/SLO tracking", tags: ["Monitoring", "Grafana"], dependencies: ["d2"], estimatedHours: 48 },
    { id: "d7", title: "Disaster Recovery Drill", status: "Planned", assignee: "Ryan F.", priority: "High", startDate: d(7), endDate: d(9), progress: 0, type: "Exercise", description: "Quarterly DR failover drill with RTO validation", tags: ["DR", "Compliance"], dependencies: ["d1"], estimatedHours: 16 },
    { id: "d8", title: "Terraform Module Refactor", status: "In Progress", assignee: "Elena V.", priority: "Low", startDate: d(-3), endDate: d(14), progress: 20, type: "Improvement", description: "Modularize infrastructure-as-code for reusability", tags: ["Terraform", "IaC"], dependencies: [], estimatedHours: 40 },
    { id: "d9", title: "Cost Optimization: Cloud Spend", status: "Planned", assignee: "Ryan F.", priority: "Medium", startDate: d(5), endDate: d(20), progress: 0, type: "Optimization", description: "Identify and eliminate unused cloud resources", tags: ["Cost", "Cloud"], dependencies: [], estimatedHours: 24 },
    { id: "d10", title: "Post-Incident Review: Feb Outage", status: "Monitoring", assignee: "Elena V.", priority: "High", startDate: d(-8), endDate: d(0), progress: 90, type: "Incident", description: "RCA and action items from February 28 outage", tags: ["Incident", "RCA"], dependencies: [], estimatedHours: 12 },
  ],

  // ── Finance & Operations ──
  "dept-9": [
    { id: "f1", title: "Q1 Financial Close", status: "Processing", assignee: "Jennifer A.", priority: "Critical", startDate: d(-5), endDate: d(5), progress: 60, type: "Report", description: "Quarterly financial close and reporting", tags: ["Quarterly", "Close"], dependencies: [], estimatedHours: 40 },
    { id: "f2", title: "Annual Budget Review", status: "In Review", assignee: "Robert P.", priority: "High", startDate: d(-14), endDate: d(7), progress: 70, type: "Budget Review", description: "Annual budget variance analysis and reforecast", tags: ["Budget", "Annual"], dependencies: [], estimatedHours: 60 },
    { id: "f3", title: "Vendor Contract Renewals", status: "Pending", assignee: "Jennifer A.", priority: "Medium", startDate: d(0), endDate: d(21), progress: 15, type: "Compliance", description: "Review and renew 12 vendor contracts expiring Q2", tags: ["Vendor", "Contracts"], dependencies: [], estimatedHours: 32 },
    { id: "f4", title: "SOC 2 Audit Preparation", status: "In Review", assignee: "Robert P.", priority: "High", startDate: d(-10), endDate: d(14), progress: 45, type: "Audit", description: "Document controls and evidence for SOC 2 Type II audit", tags: ["SOC2", "Compliance"], dependencies: [], estimatedHours: 80 },
    { id: "f5", title: "Expense Policy Update", status: "Approved", assignee: "Jennifer A.", priority: "Low", startDate: d(-7), endDate: d(0), progress: 90, type: "Policy", description: "Updated travel and expense reimbursement policy", tags: ["Policy", "HR"], dependencies: [], estimatedHours: 12 },
    { id: "f6", title: "Revenue Recognition Analysis", status: "Processing", assignee: "Robert P.", priority: "High", startDate: d(-3), endDate: d(10), progress: 30, type: "Analysis", description: "ASC 606 revenue recognition for new contract types", tags: ["Revenue", "ASC606"], dependencies: ["f1"], estimatedHours: 24 },
    { id: "f7", title: "Payroll System Migration", status: "In Review", assignee: "Jennifer A.", priority: "High", startDate: d(-8), endDate: d(12), progress: 40, type: "Project", description: "Migrate payroll from legacy system to cloud platform", tags: ["Payroll", "Migration"], dependencies: [], estimatedHours: 100, milestone: true },
    { id: "f8", title: "Tax Filing Preparation", status: "Processing", assignee: "Robert P.", priority: "Critical", startDate: d(-4), endDate: d(8), progress: 50, type: "Compliance", description: "Prepare quarterly tax filings for all jurisdictions", tags: ["Tax", "Quarterly"], dependencies: ["f1"], estimatedHours: 36 },
    { id: "f9", title: "Cost Center Restructuring", status: "Pending", assignee: "Jennifer A.", priority: "Medium", startDate: d(3), endDate: d(25), progress: 0, type: "Project", description: "Realign cost centers to match new org structure", tags: ["Cost Centers", "Reorg"], dependencies: [], estimatedHours: 28 },
    { id: "f10", title: "Insurance Policy Renewal", status: "Complete", assignee: "Robert P.", priority: "Medium", startDate: d(-12), endDate: d(-1), progress: 100, type: "Compliance", description: "Annual corporate insurance policy review and renewal", tags: ["Insurance", "Annual"], dependencies: [], estimatedHours: 16 },
  ],

  // ── HR ──
  "dept-10": [
    { id: "h1", title: "Engineering Hiring Sprint", status: "In Progress", assignee: "Patricia M.", priority: "High", startDate: d(-14), endDate: d(21), progress: 40, type: "Recruitment", description: "Hire 5 senior engineers by end of Q2", tags: ["Engineering", "Hiring"], dependencies: [], estimatedHours: 80 },
    { id: "h2", title: "New Hire Onboarding: March Cohort", status: "In Progress", assignee: "Linda H.", priority: "High", startDate: d(-3), endDate: d(11), progress: 30, type: "Onboarding", description: "Onboard 8 new hires starting March 10", tags: ["Onboarding", "March"], dependencies: [], estimatedHours: 40 },
    { id: "h3", title: "Employee Engagement Survey", status: "New", assignee: "Patricia M.", priority: "Medium", startDate: d(5), endDate: d(19), progress: 0, type: "Initiative", description: "Annual engagement survey design and distribution", tags: ["Engagement", "Survey"], dependencies: [], estimatedHours: 24 },
    { id: "h4", title: "Performance Review Cycle", status: "In Progress", assignee: "Linda H.", priority: "High", startDate: d(-7), endDate: d(14), progress: 50, type: "Review", description: "Q1 performance review cycle for all departments", tags: ["Performance", "Q1"], dependencies: [], estimatedHours: 60 },
    { id: "h5", title: "Benefits Plan Renewal", status: "On Hold", assignee: "Patricia M.", priority: "Medium", startDate: d(10), endDate: d(30), progress: 5, type: "Policy", description: "Evaluate and renew employee benefits packages", tags: ["Benefits", "Renewal"], dependencies: [], estimatedHours: 32 },
    { id: "h6", title: "DEI Workshop Series", status: "In Progress", assignee: "Linda H.", priority: "Medium", startDate: d(-10), endDate: d(20), progress: 35, type: "Initiative", description: "Monthly DEI workshops and training sessions", tags: ["DEI", "Training"], dependencies: [], estimatedHours: 30 },
    { id: "h7", title: "Leadership Development Program", status: "New", assignee: "Patricia M.", priority: "High", startDate: d(2), endDate: d(45), progress: 5, type: "Initiative", description: "Design and launch a 12-week leadership training cohort", tags: ["Leadership", "Training"], dependencies: ["h4"], estimatedHours: 90 },
    { id: "h8", title: "Exit Interview Analysis Q1", status: "In Progress", assignee: "Linda H.", priority: "Medium", startDate: d(-6), endDate: d(4), progress: 65, type: "Analysis", description: "Compile and analyze Q1 exit interview trends", tags: ["Retention", "Analysis"], dependencies: [], estimatedHours: 16 },
    { id: "h9", title: "Compensation Benchmarking", status: "New", assignee: "Patricia M.", priority: "High", startDate: d(7), endDate: d(28), progress: 0, type: "Research", description: "Market compensation study for engineering and sales roles", tags: ["Compensation", "Market"], dependencies: [], estimatedHours: 40, milestone: true },
    { id: "h10", title: "Intern Program Q2 Kickoff", status: "In Progress", assignee: "Linda H.", priority: "Low", startDate: d(-2), endDate: d(15), progress: 20, type: "Recruitment", description: "Finalize intern placements and orientation schedule", tags: ["Intern", "Q2"], dependencies: [], estimatedHours: 20 },
  ],

  // ── PMO / Leadership ──
  "dept-11": [
    { id: "l1", title: "Q2 Strategic Planning", status: "Active", assignee: "Michael T.", priority: "Critical", startDate: d(-7), endDate: d(7), progress: 55, type: "Strategic Initiative", description: "Cross-department Q2 goal alignment and resource planning", tags: ["Q2", "Strategy"], dependencies: [], estimatedHours: 40 },
    { id: "l2", title: "Portfolio Health Dashboard", status: "Active", assignee: "Sandra K.", priority: "High", startDate: d(-14), endDate: d(14), progress: 45, type: "Governance", description: "Executive portfolio health dashboard with RAG status", tags: ["Dashboard", "Portfolio"], dependencies: [], estimatedHours: 60 },
    { id: "l3", title: "Cross-Department Retrospective", status: "Planning", assignee: "Michael T.", priority: "Medium", startDate: d(3), endDate: d(10), progress: 0, type: "Review", description: "Q1 retrospective across all departments", tags: ["Retro", "Q1"], dependencies: ["l1"], milestone: true, estimatedHours: 16 },
    { id: "l4", title: "Risk Register Update", status: "Review", assignee: "Sandra K.", priority: "High", startDate: d(-5), endDate: d(3), progress: 70, type: "Governance", description: "Update enterprise risk register with Q1 findings", tags: ["Risk", "Governance"], dependencies: [], estimatedHours: 12 },
    { id: "l5", title: "Board Report Preparation", status: "Planning", assignee: "Michael T.", priority: "High", startDate: d(7), endDate: d(17), progress: 0, type: "Report", description: "Quarterly board of directors report compilation", tags: ["Board", "Report"], dependencies: ["l1", "l4"], estimatedHours: 24 },
    { id: "l6", title: "Resource Utilization Analysis", status: "Active", assignee: "Sandra K.", priority: "Medium", startDate: d(-3), endDate: d(10), progress: 30, type: "Analysis", description: "Cross-department resource utilization and capacity analysis", tags: ["Resources", "Analysis"], dependencies: [], estimatedHours: 20 },
    { id: "l7", title: "OKR Framework Rollout", status: "Active", assignee: "Michael T.", priority: "High", startDate: d(-10), endDate: d(20), progress: 35, type: "Strategic Initiative", description: "Implement company-wide OKR tracking and reporting", tags: ["OKR", "Framework"], dependencies: [], estimatedHours: 50 },
    { id: "l8", title: "Vendor Consolidation Study", status: "Planning", assignee: "Sandra K.", priority: "Medium", startDate: d(1), endDate: d(18), progress: 10, type: "Analysis", description: "Identify overlapping vendor tools across departments", tags: ["Vendor", "Cost"], dependencies: [], estimatedHours: 32 },
    { id: "l9", title: "Executive All-Hands Prep", status: "Active", assignee: "Michael T.", priority: "High", startDate: d(-2), endDate: d(5), progress: 50, type: "Event", description: "Prepare Q1 results and Q2 outlook for company all-hands", tags: ["All-Hands", "Executive"], dependencies: [], milestone: true, estimatedHours: 12 },
    { id: "l10", title: "Change Management Playbook", status: "Planning", assignee: "Sandra K.", priority: "Low", startDate: d(8), endDate: d(35), progress: 0, type: "Governance", description: "Create standardized change management process documentation", tags: ["Change Mgmt", "Documentation"], dependencies: [], estimatedHours: 40 },
  ],

  // ── Administration ──
  "dept-12": [
    { id: "a1", title: "Platform Version Upgrade", status: "In Progress", assignee: "Karen W.", priority: "High", startDate: d(-3), endDate: d(7), progress: 35, type: "Maintenance", description: "Core platform upgrade to latest version", tags: ["Upgrade", "Platform"], dependencies: [], estimatedHours: 24 },
    { id: "a2", title: "User Access Audit", status: "To Do", assignee: "Karen W.", priority: "Medium", startDate: d(2), endDate: d(8), progress: 0, type: "Audit", description: "Quarterly user access and permissions audit", tags: ["Security", "Audit"], dependencies: [], estimatedHours: 16 },
    { id: "a3", title: "System Backup Verification", status: "Done", assignee: "Karen W.", priority: "High", startDate: d(-7), endDate: d(-3), progress: 100, type: "Maintenance", description: "Verify all system backups and restore procedures", tags: ["Backup", "Verified"], dependencies: [], estimatedHours: 8 },
    { id: "a4", title: "License Management Review", status: "To Do", assignee: "Karen W.", priority: "Low", startDate: d(5), endDate: d(12), progress: 0, type: "Config", description: "Review and optimize software license allocation", tags: ["License", "Cost"], dependencies: [], estimatedHours: 8 },
    { id: "a5", title: "SSO Configuration Update", status: "In Progress", assignee: "Karen W.", priority: "High", startDate: d(-2), endDate: d(6), progress: 45, type: "Config", description: "Update SSO providers and add MFA enforcement", tags: ["SSO", "Security"], dependencies: ["a1"], estimatedHours: 20 },
    { id: "a6", title: "Data Retention Policy Enforcement", status: "To Do", assignee: "Karen W.", priority: "Medium", startDate: d(3), endDate: d(15), progress: 0, type: "Setup", description: "Implement automated data retention and purge rules", tags: ["Data", "Compliance"], dependencies: [], estimatedHours: 32 },
    { id: "a7", title: "Department Onboarding Templates", status: "In Progress", assignee: "Karen W.", priority: "Medium", startDate: d(-5), endDate: d(8), progress: 55, type: "Config", description: "Create standardized onboarding templates for new departments", tags: ["Templates", "Onboarding"], dependencies: [], estimatedHours: 18 },
    { id: "a8", title: "API Key Rotation", status: "Done", assignee: "Karen W.", priority: "Critical", startDate: d(-4), endDate: d(-1), progress: 100, type: "Maintenance", description: "Rotate all production API keys per security policy", tags: ["Security", "API"], dependencies: [], estimatedHours: 6 },
    { id: "a9", title: "Reporting Module Configuration", status: "To Do", assignee: "Karen W.", priority: "Low", startDate: d(8), endDate: d(20), progress: 0, type: "Setup", description: "Configure custom reporting dashboards for department heads", tags: ["Reporting", "Config"], dependencies: ["a1"], estimatedHours: 24 },
    { id: "a10", title: "Annual Security Review", status: "In Progress", assignee: "Karen W.", priority: "High", startDate: d(-6), endDate: d(10), progress: 25, type: "Audit", description: "Comprehensive annual security posture assessment", tags: ["Security", "Annual"], dependencies: [], milestone: true, estimatedHours: 40 },
  ],
};

// Generate calendar events from work items + additional meetings/events
export function generateCalendarEvents(deptId: string, deptColor: string): CalendarEvent[] {
  const items = DEPARTMENT_WORK_ITEMS[deptId] || [];
  const events: CalendarEvent[] = [];

  // Add task-based events (start dates and end dates)
  items.forEach((item) => {
    if (item.milestone) {
      events.push({
        id: `${item.id}-ms`,
        title: `🏁 ${item.title}`,
        date: item.endDate,
        type: "milestone",
        assignee: item.assignee,
        color: deptColor,
        description: item.description,
      });
    }

    // Add deadline events for items ending in the visible window
    events.push({
      id: `${item.id}-deadline`,
      title: item.title,
      date: item.endDate,
      type: "deadline",
      assignee: item.assignee,
      color: deptColor,
      description: `Due: ${item.description}`,
    });
  });

  // Add department-specific recurring events
  const deptEvents: Record<string, CalendarEvent[]> = {
    "dept-1": [
      { id: "se1", title: "Sales Stand-up", date: d(0), type: "meeting", assignee: "Sales Team", color: "#3B82F6", description: "Daily pipeline review" },
      { id: "se2", title: "Sales Stand-up", date: d(1), type: "meeting", assignee: "Sales Team", color: "#3B82F6" },
      { id: "se3", title: "Sales Stand-up", date: d(2), type: "meeting", assignee: "Sales Team", color: "#3B82F6" },
      { id: "se4", title: "Sales Stand-up", date: d(3), type: "meeting", assignee: "Sales Team", color: "#3B82F6" },
      { id: "se5", title: "Sales Stand-up", date: d(4), type: "meeting", assignee: "Sales Team", color: "#3B82F6" },
      { id: "se6", title: "Pipeline Review", date: d(1), time: "2:00 PM", type: "review", assignee: "Sarah M.", color: "#3B82F6", description: "Weekly pipeline review with leadership" },
      { id: "se7", title: "Pipeline Review", date: d(8), time: "2:00 PM", type: "review", assignee: "Sarah M.", color: "#3B82F6" },
      { id: "se8", title: "Demo: Acme Corp", date: d(3), time: "10:00 AM", type: "meeting", assignee: "Mike R.", color: "#3B82F6", description: "Product demo for enterprise evaluation" },
      { id: "se9", title: "Forecast Call", date: d(5), time: "9:00 AM", type: "meeting", assignee: "Sarah M.", color: "#3B82F6", description: "Monthly forecast review with VP Sales" },
      { id: "se10", title: "Deal Review: LogiTech", date: d(7), time: "3:00 PM", type: "review", assignee: "Mike R.", color: "#3B82F6" },
    ],
    "dept-2": [
      { id: "me1", title: "Marketing Sync", date: d(0), time: "9:30 AM", type: "meeting", assignee: "Marketing Team", color: "#EC4899" },
      { id: "me2", title: "Marketing Sync", date: d(2), time: "9:30 AM", type: "meeting", assignee: "Marketing Team", color: "#EC4899" },
      { id: "me3", title: "Marketing Sync", date: d(4), time: "9:30 AM", type: "meeting", assignee: "Marketing Team", color: "#EC4899" },
      { id: "me4", title: "Content Review", date: d(1), time: "1:00 PM", type: "review", assignee: "James P.", color: "#EC4899", description: "Review pending content and approvals" },
      { id: "me5", title: "Webinar Dry Run", date: d(3), time: "11:00 AM", type: "event", assignee: "James P.", color: "#EC4899" },
      { id: "me6", title: "🎤 Webinar: Platform Deep Dive", date: d(4), time: "2:00 PM", type: "launch", assignee: "James P.", color: "#EC4899", description: "Live webinar event" },
      { id: "me7", title: "Campaign Debrief", date: d(8), time: "10:00 AM", type: "review", assignee: "James P.", color: "#EC4899" },
      { id: "me8", title: "Design Sprint Kickoff", date: d(6), time: "9:00 AM", type: "event", assignee: "Amy K.", color: "#EC4899" },
      { id: "me9", title: "Brand Guidelines Presentation", date: d(3), time: "3:00 PM", type: "meeting", assignee: "Amy K.", color: "#EC4899" },
    ],
    "dept-4": [
      { id: "ce1", title: "CS Team Huddle", date: d(0), time: "9:00 AM", type: "meeting", assignee: "CS Team", color: "#10B981" },
      { id: "ce2", title: "CS Team Huddle", date: d(2), time: "9:00 AM", type: "meeting", assignee: "CS Team", color: "#10B981" },
      { id: "ce3", title: "CS Team Huddle", date: d(4), time: "9:00 AM", type: "meeting", assignee: "CS Team", color: "#10B981" },
      { id: "ce4", title: "Client Call: Acme Corp", date: d(1), time: "10:00 AM", type: "meeting", assignee: "Maria C.", color: "#10B981" },
      { id: "ce5", title: "Renewal Review", date: d(3), time: "2:00 PM", type: "review", assignee: "John D.", color: "#10B981" },
      { id: "ce6", title: "Escalation Triage", date: d(0), time: "4:00 PM", type: "review", assignee: "Maria C.", color: "#10B981" },
      { id: "ce7", title: "Advisory Board Prep", date: d(2), time: "1:00 PM", type: "meeting", assignee: "Maria C.", color: "#10B981" },
      { id: "ce8", title: "Client Health Review", date: d(5), time: "11:00 AM", type: "review", assignee: "Kate W.", color: "#10B981" },
    ],
    "dept-5": [
      { id: "ie1", title: "Implementation Stand-up", date: d(0), type: "meeting", assignee: "Impl Team", color: "#F59E0B" },
      { id: "ie2", title: "Implementation Stand-up", date: d(1), type: "meeting", assignee: "Impl Team", color: "#F59E0B" },
      { id: "ie3", title: "Implementation Stand-up", date: d(2), type: "meeting", assignee: "Impl Team", color: "#F59E0B" },
      { id: "ie4", title: "Implementation Stand-up", date: d(3), type: "meeting", assignee: "Impl Team", color: "#F59E0B" },
      { id: "ie5", title: "Implementation Stand-up", date: d(4), type: "meeting", assignee: "Impl Team", color: "#F59E0B" },
      { id: "ie6", title: "Sprint Planning", date: d(1), time: "10:00 AM", type: "meeting", assignee: "David K.", color: "#F59E0B" },
      { id: "ie7", title: "Client Demo: GlobalRetail", date: d(2), time: "2:00 PM", type: "meeting", assignee: "Nina R.", color: "#F59E0B" },
      { id: "ie8", title: "Go-Live Review: FinanceHub", date: d(4), time: "10:00 AM", type: "review", assignee: "Paul S.", color: "#F59E0B", description: "Go-live readiness gate review" },
      { id: "ie9", title: "Resource Allocation Meeting", date: d(5), time: "3:00 PM", type: "meeting", assignee: "David K.", color: "#F59E0B" },
      { id: "ie10", title: "Sprint Retrospective", date: d(5), time: "1:00 PM", type: "review", assignee: "David K.", color: "#F59E0B" },
    ],
    "dept-6": [
      { id: "pe1", title: "Product Standup", date: d(0), time: "10:00 AM", type: "meeting", assignee: "Product Team", color: "#6366F1" },
      { id: "pe2", title: "Product Standup", date: d(1), time: "10:00 AM", type: "meeting", assignee: "Product Team", color: "#6366F1" },
      { id: "pe3", title: "Product Standup", date: d(2), time: "10:00 AM", type: "meeting", assignee: "Product Team", color: "#6366F1" },
      { id: "pe4", title: "Product Standup", date: d(3), time: "10:00 AM", type: "meeting", assignee: "Product Team", color: "#6366F1" },
      { id: "pe5", title: "Product Standup", date: d(4), time: "10:00 AM", type: "meeting", assignee: "Product Team", color: "#6366F1" },
      { id: "pe6", title: "Sprint Review", date: d(4), time: "2:00 PM", type: "review", assignee: "Lisa Z.", color: "#6366F1" },
      { id: "pe7", title: "Roadmap Planning", date: d(2), time: "1:00 PM", type: "meeting", assignee: "Lisa Z.", color: "#6366F1" },
      { id: "pe8", title: "UX Research Debrief", date: d(6), time: "11:00 AM", type: "review", assignee: "Priya S.", color: "#6366F1" },
      { id: "pe9", title: "Release Planning: v4.2", date: d(8), time: "10:00 AM", type: "meeting", assignee: "Lisa Z.", color: "#6366F1" },
    ],
    "dept-7": [
      { id: "sue1", title: "Support Triage", date: d(0), time: "8:30 AM", type: "meeting", assignee: "Support Team", color: "#EF4444" },
      { id: "sue2", title: "Support Triage", date: d(1), time: "8:30 AM", type: "meeting", assignee: "Support Team", color: "#EF4444" },
      { id: "sue3", title: "Support Triage", date: d(2), time: "8:30 AM", type: "meeting", assignee: "Support Team", color: "#EF4444" },
      { id: "sue4", title: "Support Triage", date: d(3), time: "8:30 AM", type: "meeting", assignee: "Support Team", color: "#EF4444" },
      { id: "sue5", title: "SLA Review", date: d(2), time: "3:00 PM", type: "review", assignee: "Tom B.", color: "#EF4444" },
      { id: "sue6", title: "Escalation Meeting", date: d(1), time: "11:00 AM", type: "meeting", assignee: "Tom B.", color: "#EF4444" },
      { id: "sue7", title: "KB Content Sprint", date: d(3), time: "1:00 PM", type: "event", assignee: "Sam L.", color: "#EF4444" },
    ],
    "dept-8": [
      { id: "de1", title: "DevOps Standup", date: d(0), time: "9:00 AM", type: "meeting", assignee: "DevOps Team", color: "#06B6D4" },
      { id: "de2", title: "DevOps Standup", date: d(1), time: "9:00 AM", type: "meeting", assignee: "DevOps Team", color: "#06B6D4" },
      { id: "de3", title: "DevOps Standup", date: d(2), time: "9:00 AM", type: "meeting", assignee: "DevOps Team", color: "#06B6D4" },
      { id: "de4", title: "DevOps Standup", date: d(3), time: "9:00 AM", type: "meeting", assignee: "DevOps Team", color: "#06B6D4" },
      { id: "de5", title: "Change Advisory Board", date: d(1), time: "2:00 PM", type: "review", assignee: "Ryan F.", color: "#06B6D4" },
      { id: "de6", title: "🚀 Deploy v4.1.3", date: d(2), time: "6:00 AM", type: "deployment", assignee: "Ryan F.", color: "#06B6D4" },
      { id: "de7", title: "Incident Review", date: d(4), time: "10:00 AM", type: "review", assignee: "Elena V.", color: "#06B6D4" },
      { id: "de8", title: "Capacity Planning", date: d(5), time: "1:00 PM", type: "meeting", assignee: "Ryan F.", color: "#06B6D4" },
    ],
    "dept-3": [
      { id: "bde1", title: "BD Team Sync", date: d(0), time: "10:00 AM", type: "meeting", assignee: "BD Team", color: "#8B5CF6" },
      { id: "bde2", title: "BD Team Sync", date: d(2), time: "10:00 AM", type: "meeting", assignee: "BD Team", color: "#8B5CF6" },
      { id: "bde3", title: "BD Team Sync", date: d(4), time: "10:00 AM", type: "meeting", assignee: "BD Team", color: "#8B5CF6" },
      { id: "bde4", title: "Partner Strategy Review", date: d(1), time: "2:00 PM", type: "review", assignee: "Alex R.", color: "#8B5CF6", description: "Review active partnership progress" },
      { id: "bde5", title: "APAC Market Call", date: d(3), time: "8:00 AM", type: "meeting", assignee: "Nina W.", color: "#8B5CF6" },
      { id: "bde6", title: "Board Presentation Dry Run", date: d(1), time: "4:00 PM", type: "meeting", assignee: "Alex R.", color: "#8B5CF6" },
      { id: "bde7", title: "Channel Partner Webinar", date: d(5), time: "11:00 AM", type: "event", assignee: "Nina W.", color: "#8B5CF6" },
    ],
    "dept-9": [
      { id: "fe1", title: "Finance Standup", date: d(0), time: "9:00 AM", type: "meeting", assignee: "Finance Team", color: "#F97316" },
      { id: "fe2", title: "Finance Standup", date: d(2), time: "9:00 AM", type: "meeting", assignee: "Finance Team", color: "#F97316" },
      { id: "fe3", title: "Finance Standup", date: d(4), time: "9:00 AM", type: "meeting", assignee: "Finance Team", color: "#F97316" },
      { id: "fe4", title: "Budget Review Meeting", date: d(1), time: "10:00 AM", type: "review", assignee: "Jennifer A.", color: "#F97316", description: "Weekly budget variance review" },
      { id: "fe5", title: "Audit Prep Session", date: d(3), time: "2:00 PM", type: "meeting", assignee: "Robert P.", color: "#F97316" },
      { id: "fe6", title: "Vendor Negotiation Call", date: d(2), time: "3:00 PM", type: "meeting", assignee: "Jennifer A.", color: "#F97316" },
      { id: "fe7", title: "Q1 Close Checkpoint", date: d(4), time: "11:00 AM", type: "deadline", assignee: "Jennifer A.", color: "#F97316" },
    ],
    "dept-10": [
      { id: "he1", title: "HR Team Meeting", date: d(0), time: "9:30 AM", type: "meeting", assignee: "HR Team", color: "#14B8A6" },
      { id: "he2", title: "HR Team Meeting", date: d(3), time: "9:30 AM", type: "meeting", assignee: "HR Team", color: "#14B8A6" },
      { id: "he3", title: "Interview Panel: Sr. Engineer", date: d(1), time: "10:00 AM", type: "meeting", assignee: "Patricia M.", color: "#14B8A6" },
      { id: "he4", title: "Interview Panel: Sr. Engineer", date: d(2), time: "2:00 PM", type: "meeting", assignee: "Patricia M.", color: "#14B8A6" },
      { id: "he5", title: "New Hire Orientation", date: d(0), time: "1:00 PM", type: "event", assignee: "Linda H.", color: "#14B8A6", description: "March cohort orientation day" },
      { id: "he6", title: "Performance Review Calibration", date: d(4), time: "10:00 AM", type: "review", assignee: "Patricia M.", color: "#14B8A6" },
      { id: "he7", title: "DEI Workshop: Inclusive Leadership", date: d(5), time: "2:00 PM", type: "event", assignee: "Linda H.", color: "#14B8A6" },
    ],
    "dept-11": [
      { id: "le1", title: "PMO Weekly Sync", date: d(1), time: "9:00 AM", type: "meeting", assignee: "PMO Team", color: "#A855F7" },
      { id: "le2", title: "PMO Weekly Sync", date: d(8), time: "9:00 AM", type: "meeting", assignee: "PMO Team", color: "#A855F7" },
      { id: "le3", title: "Executive Strategy Session", date: d(2), time: "10:00 AM", type: "meeting", assignee: "Michael T.", color: "#A855F7", description: "Q2 strategic alignment" },
      { id: "le4", title: "Portfolio Review", date: d(3), time: "2:00 PM", type: "review", assignee: "Sandra K.", color: "#A855F7" },
      { id: "le5", title: "Risk Committee Meeting", date: d(4), time: "11:00 AM", type: "meeting", assignee: "Michael T.", color: "#A855F7" },
      { id: "le6", title: "All-Hands Rehearsal", date: d(4), time: "3:00 PM", type: "meeting", assignee: "Michael T.", color: "#A855F7" },
      { id: "le7", title: "Company All-Hands", date: d(5), time: "10:00 AM", type: "event", assignee: "Michael T.", color: "#A855F7", description: "Q1 results and Q2 outlook" },
    ],
    "dept-12": [
      { id: "ae1", title: "Admin Check-in", date: d(1), time: "9:00 AM", type: "meeting", assignee: "Karen W.", color: "#84CC16" },
      { id: "ae2", title: "Admin Check-in", date: d(3), time: "9:00 AM", type: "meeting", assignee: "Karen W.", color: "#84CC16" },
      { id: "ae3", title: "Platform Upgrade Window", date: d(5), time: "6:00 AM", type: "deployment", assignee: "Karen W.", color: "#84CC16", description: "Scheduled maintenance window" },
      { id: "ae4", title: "Security Review Call", date: d(2), time: "2:00 PM", type: "review", assignee: "Karen W.", color: "#84CC16" },
      { id: "ae5", title: "License Audit Prep", date: d(4), time: "10:00 AM", type: "meeting", assignee: "Karen W.", color: "#84CC16" },
    ],
  };

  events.push(...(deptEvents[deptId] || []));
  return events;
}
