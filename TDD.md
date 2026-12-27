# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

# AI Job Application Assistant
**Version:** 1.0
**Based on:** PRD Version 2.0
**Architecture Type:** Multi-user SaaS
**Backend:** Python + FastAPI
**Frontend:** React + TypeScript
**Database:** PostgreSQL
**Status:** Technical Specification

---

# 1. INTRODUCTION

## 1.1 Purpose
This document defines the functional and non-functional requirements of the AI Job Application Assistant.

It establishes the expected behavior of the software and provides a reference for developers, testers, administrators, and product stakeholders.

## 1.2 Scope
The application will provide:

- User registration and authentication.
- Personalized professional profiles.
- User-specific salary preferences.
- Configurable job-search scheduling.
- Multiple resume management.
- Automated job discovery.
- Job authenticity and fraud detection.
- AI-powered job matching.
- Intelligent resume selection.
- Job recommendations.
- Application approval workflows.
- Permitted application submission.
- Application tracking.
- Subscription and quota management.
- Admin dashboard.
- AI career assistance.

## 1.3 Definitions
TermDescriptionUserRegistered job seekerAdminAuthorized platform administratorJob SourceExternal provider of job listingsJob MatchEvaluation of job relevanceAuthenticity ScoreEvidence-based job risk assessmentResume ParsingExtracting information from a resumeAssisted ApplicationApplication processed through a permitted integrationDaily QuotaMaximum successful assisted applications allowed per dayIdempotencyPreventing duplicate processing of the same operationTenant IsolationSeparating each user's information and operations
---

# 2. SYSTEM USERS AND ACTORS

## 2.1 Primary Actors

### Job Seeker
Interacts with the platform to manage their profile, search preferences, resumes, recommendations, and applications.

### Administrator
Manages users, job sources, subscriptions, suspicious listings, reports, and platform operations.

### Background Scheduler
Initiates job searches according to user-configured schedules.

### Job Source Provider
Provides permitted job listing information.

### AI Service
Processes resumes, extracts job information, evaluates relevance, and generates grounded application materials.

### Payment Provider
Processes subscription payments and sends payment events.

### Notification Provider
Delivers emails and push notifications.

---

# 3. FUNCTIONAL REQUIREMENTS

## FR-001: User Registration and Authentication
The system shall:

1. Allow users to register.
2. Verify registered email addresses.
3. Support secure login and logout.
4. Support password reset.
5. Maintain secure sessions.
6. Support account suspension.
7. Support account deletion.
8. Prevent unauthorized access to user accounts.

## FR-002: Professional Profile Management
The system shall allow users to:

1. Enter personal information.
2. Add educational qualifications.
3. Add professional experience.
4. Maintain technical skills.
5. Add projects.
6. Add optional certifications.
7. Update their professional summary.
8. Modify availability and notice period.
9. Update their profile whenever required.
The system shall maintain the relationship between user profiles and associated professional information.

## FR-003: User-Specific Job Preferences
The system shall allow each user to configure:

- Job categories.
- Role keywords.
- Experience levels.
- Locations.
- Work modes.
- Employment types.
- Relocation preferences.
- Excluded companies.
- Excluded job categories.
Preferences must remain independent for every user.

## FR-004: Salary Configuration
The system shall:

1. Collect each user's minimum expected salary.
2. Support an optional maximum salary.
3. Support salary currency.
4. Support monthly and annual preferences.
5. Normalize salary values for comparison.
6. Distinguish gross and take-home compensation.
7. Identify unspecified salary information.
8. Allow users to change salary preferences.
No salary value shall be globally enforced across all users.

## FR-005: Job-Search Scheduling
The system shall allow users to:

1. Enable or disable automatic job searching.
2. Configure start time.
3. Configure end time.
4. Configure search interval.
5. Configure timezone.
6. Modify schedules.
7. Pause scheduled searches.
The scheduler shall:

- Run searches within the configured time window.
- Respect source rate limits.
- Prevent duplicate scheduled executions.
- Handle timezone changes.
- Handle daylight-saving transitions.
- Pause or safely complete ongoing tasks outside the search window.

## FR-006: Resume Management
The system shall:

1. Allow multiple resume uploads.
2. Support PDF and DOCX formats.
3. Validate file type and size.
4. Store original files privately.
5. Extract resume information.
6. Display extracted information.
7. Allow corrections.
8. Require user confirmation.
9. Maintain resume versions.
10. Allow users to delete resumes.

## FR-007: Resume Intelligence
The system shall:

- Compare all applicable confirmed resumes against job requirements.
- Calculate resume relevance.
- Recommend the best resume.
- Explain resume selection.
- Identify missing keywords.
- Identify missing skills.
- Generate optional optimized resume drafts.
- Preserve original resume versions.
Generated documents must use user-confirmed information.

## FR-008: Job Discovery
The system shall:

1. Retrieve listings from permitted sources.
2. Normalize job information.
3. Record source information.
4. Identify duplicate listings.
5. Identify expired listings.
6. Extract job requirements.
7. Maintain original listing URLs.
8. Record discovery timestamps.

## FR-009: Job Authenticity Verification
The system shall evaluate:

- Company identity.
- Company website.
- Recruiter information.
- Email domain.
- Application destination.
- Official job listing availability.
- Salary claims.
- Suspicious payment requests.
- Job description consistency.
- Duplicate advertisements.
- Available reputation evidence.
The system shall classify listings as:

1. Lower Risk.
2. Needs Review.
3. High Risk.
The system shall maintain supporting evidence and timestamps.

High-risk listings must be blocked from assisted application.

Unknown information must not be treated as verified.

## FR-010: Job Matching
The system shall evaluate:

- Technical skills.
- Education.
- Experience.
- Projects.
- Role relevance.
- Job category.
- Salary.
- Location.
- Work mode.
- Employment type.
Mandatory requirements shall be checked using deterministic application logic.

AI-assisted scoring shall rank jobs that pass mandatory eligibility checks.

## FR-011: Job Recommendations
Each recommendation shall contain:

- Job title.
- Company.
- Description summary.
- Salary.
- Location.
- Work mode.
- Posting date.
- Source.
- Original job URL.
- Match score.
- Matching qualifications.
- Skill gaps.
- Authenticity classification.
- Verification explanation.
- Selected resume.

## FR-012: Notifications
The system shall support:

- In-app notifications.
- Email notifications.
- Push notifications.
Users shall be able to configure notification preferences.

The system shall provide daily activity summaries.

## FR-013: Job Approval
The system shall provide Yes and No actions when assisted-application capacity is available.

Yes shall initiate application preparation.

No shall decline the recommendation.

Declining must not consume quota.

## FR-014: Application Preparation
The system shall prepare:

- Selected resume.
- Optional cover letter.
- Application question drafts.
- Supporting application documents.
All generated information must be grounded in confirmed user information.

## FR-015: Final Application Approval
The system shall display all application materials before submission.

The user must explicitly confirm the final application.

The system shall record:

- Initial approval.
- Final approval.
- Approval timestamp.
- Approved document versions.
- Submission attempt.

## FR-016: Application Submission
The system shall support permitted application submission methods.

When submission is unsupported:

- Open the original application page.
- Provide the selected resume.
- Provide approved application materials.
- Mark the application as manual or user-completed as appropriate.
The system shall not bypass external restrictions.

## FR-017: Application Tracking
The system shall maintain:

- Application status.
- Submission method.
- Selected resume version.
- Application documents.
- Submission timestamp.
- Failure information.
- Employer updates.
- User updates.

## FR-018: Subscription Management
The system shall support six plans:

PlanMonthly priceDaily successful submissionsFree₹01Starter₹993Basic₹19910Plus₹29920Pro₹39930Max₹49950The system shall support purchasing, renewal, cancellation, upgrades, downgrades, payment verification, and billing history.

## FR-019: Daily Quota Management
The system shall:

1. Count successful assisted submissions only.
2. Exclude failed submissions.
3. Exclude declined recommendations.
4. Exclude manual applications.
5. Prevent duplicate counting.
6. Prevent duplicate submissions.
7. Reset quotas according to the user's timezone.
8. Expire unused capacity.
9. Expire unanswered approvals.
10. Maintain quota history.

## FR-020: Admin Management
The admin dashboard shall provide:

- User management.
- Job management.
- Company management.
- Fraud report management.
- Job-source management.
- Subscription management.
- Quota monitoring.
- Application monitoring.
- Notification monitoring.
- Analytics.
- Audit logs.

## FR-021: Account Privacy
The system shall provide:

- Data export.
- Account deletion.
- Resume deletion.
- Consent management.
- Secure access controls.
- Personal data retention policies.

## FR-022: AI Career Assistant
The system shall support later-phase functionality:

- Career questions.
- Skill recommendations.
- Resume guidance.
- Interview preparation.
- Follow-up message generation.
- Salary insights.

---

# 4. BUSINESS RULES
Rule IDBusiness ruleBR-001Every user has independent preferences.BR-002Salary requirements are user-configurable.BR-003Search schedules are user-configurable.BR-004Search operations respect source restrictions.BR-005Unconfirmed resume data cannot be treated as verified.BR-006Mandatory eligibility filters cannot be overridden by AI.BR-007High-risk jobs cannot enter assisted submission.BR-008Unknown verification evidence must remain unknown.BR-009No application without explicit final approval.BR-010Failed submissions do not consume quota.BR-011Successful submissions consume quota once.BR-012Manual applications do not consume assisted quota.BR-013Declined recommendations do not consume quota.BR-014Daily quotas reset at the user's local-day boundary.BR-015Unused quota does not roll over.BR-016Duplicate applications must be prevented.BR-017Subscription state must be verified server-side.BR-018User data must remain isolated.BR-019Administrators require authorized permissions.BR-020AI must not fabricate qualifications or application answers.
---

# 5. USE CASES

## UC-001: User Registration
Actor: Job Seeker

1. User opens registration.
2. Enters required information.
3. Verifies email.
4. Completes authentication.
5. System creates the account.
6. User proceeds to onboarding.
Expected result: Registered account.

## UC-002: Configure Preferences
Actor: Job Seeker

1. User opens preferences.
2. Enters job categories.
3. Selects locations.
4. Enters salary requirements.
5. Selects work mode.
6. Saves preferences.
Expected result: Personalized job-search configuration.

## UC-003: Configure Search Schedule
Actor: Job Seeker

1. User enables automatic searching.
2. Selects start time.
3. Selects end time.
4. Selects interval.
5. Selects timezone.
6. Saves configuration.
Expected result: Independent schedule for the user.

## UC-004: Upload Resume
Actor: Job Seeker

1. User uploads a resume.
2. System validates the file.
3. System extracts information.
4. User reviews extracted information.
5. User corrects errors.
6. User confirms information.
Expected result: Confirmed resume version.

## UC-005: Discover and Verify Jobs
Actor: Background Scheduler

1. Scheduler starts an eligible search.
2. Retrieves permitted listings.
3. Normalizes job data.
4. Checks duplicates and expiry.
5. Evaluates authenticity.
6. Stores verification results.
Expected result: Evaluated job listings.

## UC-006: Recommend Relevant Job
Actor: Matching Engine

1. Retrieves user preferences.
2. Checks mandatory requirements.
3. Compares confirmed resumes.
4. Calculates relevance.
5. Selects the best resume.
6. Creates recommendation.
7. Sends notification.
Expected result: Personalized recommendation.

## UC-007: Apply for a Job
Actor: Job Seeker

1. User opens recommendation.
2. Reviews job details.
3. Reviews authenticity information.
4. Selects Yes.
5. Reviews prepared materials.
6. Confirms final submission.
7. System checks quota and permissions.
8. Executes permitted submission.
9. Records the outcome.
Expected result: Submitted application or documented failure/manual fallback.

## UC-008: Manage Subscription
Actor: Job Seeker

1. User selects a plan.
2. Initiates payment.
3. Payment provider processes transaction.
4. Server verifies payment.
5. Subscription is activated.
6. Quota is updated according to billing rules.
Expected result: Verified subscription.

## UC-009: Investigate Fraud Report
Actor: Administrator

1. Admin opens fraud reports.
2. Selects reported listing.
3. Reviews evidence.
4. Investigates company and source.
5. Records investigation outcome.
6. Updates listing status where justified.
Expected result: Auditable fraud investigation.

---

# 6. NON-FUNCTIONAL REQUIREMENTS

## NFR-001: Performance

- API responses should be optimized.
- Heavy processing must run asynchronously.
- Large job lists must use pagination.
- Resume processing must not block normal requests.
Initial performance targets should be established through load testing.

## NFR-002: Reliability

- Persistent task queues.
- Safe task recovery.
- Idempotent operations.
- Duplicate prevention.
- Database backups.
- Error monitoring.

## NFR-003: Security

- Secure authentication.
- Password hashing.
- Encryption in transit and at rest.
- Role-based access.
- Tenant isolation.
- Secure file validation.
- Audit logging.

## NFR-004: Scalability

- Multiple concurrent users.
- Independent schedules.
- Horizontal scaling of background workers.
- Efficient database queries.
- Scalable object storage.

## NFR-005: Maintainability

- Modular architecture.
- Versioned APIs.
- Automated tests.
- Documentation.
- Centralized configuration.
- Structured logging.

## NFR-006: Availability
The production system shall have defined uptime, backup, disaster-recovery, and recovery-time targets before launch.

---

# 7. ERROR HANDLING REQUIREMENTS
The system shall handle:

- Authentication failures.
- Invalid resumes.
- Parsing failures.
- External API outages.
- Job-source rate limits.
- Verification failures.
- AI service failures.
- Notification delivery failures.
- Payment failures.
- Submission failures.
- Duplicate requests.
- Scheduler failures.
Every important error shall be recorded with an appropriate status and diagnostic information.

Sensitive information must not be exposed in error messages.

---

# 8. DATA REQUIREMENTS
The application shall maintain:

- User accounts.
- User preferences.
- Schedules.
- Professional profiles.
- Resumes.
- Job sources.
- Companies.
- Job listings.
- Verification records.
- Recommendations.
- Approvals.
- Applications.
- Application documents.
- Subscriptions.
- Payments.
- Quotas.
- Notifications.
- Fraud reports.
- Audit logs.
Records shall have appropriate ownership, relationships, timestamps, and retention policies.

---

# 9. TESTING REQUIREMENTS
The testing process shall include:

1. Unit testing.
2. Integration testing.
3. API testing.
4. Authentication testing.
5. Authorization testing.
6. Tenant isolation testing.
7. Resume extraction testing.
8. Job matching testing.
9. Fraud detection evaluation.
10. Scheduler testing.
11. Timezone testing.
12. Quota accuracy testing.
13. Duplicate submission testing.
14. Payment verification testing.
15. End-to-end testing.
16. Performance testing.
17. Security testing.

---

# 10. ACCEPTANCE REQUIREMENTS
The product shall be accepted for production only when:

- User-specific preferences work correctly.
- User-specific scheduling works correctly.
- Multiple resume management works correctly.
- Job discovery uses permitted sources.
- Job verification provides explainable evidence.
- Matching produces relevant recommendations.
- Resume selection is traceable.
- Approval workflows are enforced.
- Only successful assisted submissions consume quota.
- Subscription states are verified.
- Admin access is properly restricted.
- Personal information is protected.
- Core functionality passes testing.

---

# 11. REQUIREMENTS TRACEABILITY
Each functional requirement must be linked to:

- Product requirement.
- Backend module.
- API endpoint.
- Database entity.
- Frontend screen.
- Test case.
No production feature should be considered complete without corresponding implementation and verification evidence.

**END OF SRS – VERSION 1.0**