# TECHNICAL DESIGN DOCUMENT (TDD)

# AI Job Application Assistant
**Version:** 1.0
**Reference:** PRD V2.0 and SRS V1.0
**Architecture:** Modular Multi-Tenant SaaS
**Backend:** Python + FastAPI
**Frontend:** React + TypeScript
**Database:** PostgreSQL
**Background Processing:** Celery + Redis
**Status:** Proposed Technical Architecture

---

# 1. TECHNICAL OVERVIEW

## 1.1 Architecture Objective
Build a modular, secure, scalable multi-user job application platform.

The architecture must support:

- Independent user preferences.
- Independent job schedules.
- Multiple resume versions.
- Automated job discovery.
- Job authenticity verification.
- AI-powered matching.
- Application approvals.
- Authorized submission workflows.
- Subscription management.
- Admin operations.

## 1.2 Architectural Approach
Use a modular monolith initially, with independently scalable background workers.

This approach provides:

- Simpler deployment.
- Clear domain boundaries.
- Easier testing.
- Lower initial infrastructure complexity.
- A future migration path to microservices.
Do not introduce microservices unnecessarily during the MVP.

---

# 2. TECHNOLOGY STACK
LayerTechnologyFrontendReactLanguageTypeScriptUIComponent-based responsive UIBackendPythonAPI FrameworkFastAPIORMSQLAlchemyMigrationsAlembicDatabasePostgreSQLCacheRedisTask QueueCeleryTask SchedulerCelery Beat plus persistent scheduling recordsAI IntegrationLLM APIs and embedding modelsResume ParsingPDF/DOCX extraction librariesFile StoragePrivate S3-compatible object storageAuthenticationSecure token/session-based authenticationPaymentsIndia-capable payment providerTestingPytest and frontend testing toolsAPI DocumentationOpenAPIDeploymentDockerCI/CDGitHub ActionsMonitoringStructured logs, metrics and error trackingSpecific service providers and model vendors should be selected after evaluating cost, privacy, reliability, and integration permissions.

---

# 3. SYSTEM ARCHITECTURE

## 3.1 High-Level Architecture
User Browser
|
v
React Frontend
|
v
FastAPI Backend
|
+-- Authentication Module
+-- User Profile Module
+-- Preferences Module
+-- Resume Module
+-- Job Discovery Module
+-- Job Verification Module
+-- Matching Module
+-- Recommendation Module
+-- Application Module
+-- Subscription Module
+-- Quota Module
+-- Notification Module
+-- Admin Module
|
+-- PostgreSQL
+-- Redis
+-- Private Object Storage
|
v
Celery Workers
|
+-- Job Search Tasks
+-- Resume Processing
+-- Authenticity Verification
+-- AI Matching
+-- Notification Tasks
+-- Application Processing
+-- Quota Reset Tasks
|
v
External Integrations
|
+-- Permitted Job APIs
+-- AI Services
+-- Payment Provider
+-- Email Provider
+-- Push Notification Provider

## 3.2 Core Architectural Components

### Frontend
Responsible for user interaction, dashboard rendering, profile management, recommendations, and application approval.

### API Backend
Responsible for business logic, authentication, data access, and request validation.

### Database
Responsible for persistent application information.

### Background Workers
Responsible for scheduled and long-running processing.

### AI Layer
Responsible for extraction, semantic analysis, matching, and grounded content generation.

### Integration Layer
Responsible for external job sources, payment services, and notifications.

---

# 4. BACKEND PROJECT STRUCTURE
Recommended initial structure:

```
ai-job-assistant/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── dependencies.py
│   │   │
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── router.py
│   │   │       ├── auth.py
│   │   │       ├── users.py
│   │   │       ├── profiles.py
│   │   │       ├── preferences.py
│   │   │       ├── schedules.py
│   │   │       ├── resumes.py
│   │   │       ├── jobs.py
│   │   │       ├── verification.py
│   │   │       ├── recommendations.py
│   │   │       ├── applications.py
│   │   │       ├── subscriptions.py
│   │   │       ├── notifications.py
│   │   │       └── admin.py
│   │   │
│   │   ├── core/
│   │   │   ├── security.py
│   │   │   ├── permissions.py
│   │   │   ├── database.py
│   │   │   ├── redis.py
│   │   │   ├── exceptions.py
│   │   │   ├── logging.py
│   │   │   └── storage.py
│   │   │
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   │
│   │   ├── modules/
│   │   │   ├── authentication/
│   │   │   ├── users/
│   │   │   ├── profiles/
│   │   │   ├── preferences/
│   │   │   ├── scheduling/
│   │   │   ├── resumes/
│   │   │   ├── job_sources/
│   │   │   ├── job_ingestion/
│   │   │   ├── job_verification/
│   │   │   ├── job_matching/
│   │   │   ├── recommendations/
│   │   │   ├── notifications/
│   │   │   ├── applications/
│   │   │   ├── subscriptions/
│   │   │   ├── quotas/
│   │   │   ├── payments/
│   │   │   ├── analytics/
│   │   │   └── admin/
│   │   │
│   │   ├── ai/
│   │   │   ├── llm_client.py
│   │   │   ├── embeddings.py
│   │   │   ├── resume_extractor.py
│   │   │   ├── job_extractor.py
│   │   │   ├── matching_engine.py
│   │   │   ├── verification_analyzer.py
│   │   │   └── document_generator.py
│   │   │
│   │   ├── integrations/
│   │   │   ├── jobs/
│   │   │   ├── payments/
│   │   │   ├── email/
│   │   │   └── notifications/
│   │   │
│   │   ├── tasks/
│   │   │   ├── job_search.py
│   │   │   ├── resume_processing.py
│   │   │   ├── verification.py
│   │   │   ├── matching.py
│   │   │   ├── notifications.py
│   │   │   ├── applications.py
│   │   │   └── quotas.py
│   │   │
│   │   └── utils/
│   │
│   ├── migrations/
│   ├── tests/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── features/
│   │   │   ├── authentication/
│   │   │   ├── dashboard/
│   │   │   ├── profile/
│   │   │   ├── preferences/
│   │   │   ├── schedules/
│   │   │   ├── resumes/
│   │   │   ├── jobs/
│   │   │   ├── verification/
│   │   │   ├── recommendations/
│   │   │   ├── applications/
│   │   │   ├── subscriptions/
│   │   │   └── notifications/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── tests/
│   ├── package.json
│   └── Dockerfile
│
├── infrastructure/
│   ├── docker/
│   ├── deployment/
│   └── monitoring/
│
├── docs/
│   ├── PRD.md
│   ├── SRS.md
│   ├── TDD.md
│   ├── API.md
│   └── DATABASE.md
│
├── docker-compose.yml
├── .gitignore
└── README.md
```
The project should be organized by business domains, with clear boundaries between API controllers, services, repositories, models, and background tasks.

---

# 5. DATABASE DESIGN
Use PostgreSQL with SQLAlchemy and Alembic migrations.

All user-owned records must include ownership information and enforce tenant isolation.

## 5.1 Users

### users
ColumnTypeDescriptionidUUIDPrimary keyemailVARCHARUnique emailpassword_hashTEXTSecure password hashfull_nameVARCHARUser namephoneVARCHARContact numberaccount_statusVARCHARAccount stateemail_verifiedBOOLEANEmail verificationcreated_atTIMESTAMPCreation dateupdated_atTIMESTAMPModification date
## 5.2 User Preferences

### user_preferences
ColumnTypeDescriptionidUUIDPrimary keyuser_idUUIDUser referencemin_salaryDECIMALMinimum salarymax_salaryDECIMALOptional maximumcurrencyVARCHARCurrencysalary_periodVARCHARMonthly or annualallow_unspecified_salaryBOOLEANSalary preferencepreferred_locationsJSONBLocationswork_modesJSONBWork modesemployment_typesJSONBEmployment typesexperience_levelsJSONBExperience preferencesrole_categoriesJSONBPreferred rolesexcluded_companiesJSONBExcluded companiescreated_atTIMESTAMPCreation dateupdated_atTIMESTAMPModification dateEach user should have an independent preference record.

## 5.3 Job Schedules

### user_schedules
ColumnTypeDescriptionidUUIDPrimary keyuser_idUUIDUser referenceenabledBOOLEANScheduler enabledstart_timeTIMEStart timeend_timeTIMEEnd timeinterval_minutesINTEGERSearch frequencytimezoneVARCHARIANA timezoneactive_daysJSONBOptional search dayscreated_atTIMESTAMPCreation dateupdated_atTIMESTAMPModification dateUse IANA timezone identifiers such as Asia/Kolkata.

## 5.4 Professional Profiles

### professional_profiles

- id
- user_id
- professional_summary
- experience_level
- notice_period
- availability
- relocation_preference
- created_at
- updated_at

### education

- id
- user_id
- qualification
- specialization
- institution
- graduation_year
- academic_details

### experiences

- id
- user_id
- company_name
- job_title
- employment_type
- start_date
- end_date
- responsibilities

### skills

- id
- user_id
- skill_name
- skill_category
- proficiency_level
- verification_status

### projects

- id
- user_id
- title
- description
- technologies
- project_url

### certifications

- id
- user_id
- certification_name
- issuing_organization
- issue_date
- expiry_date

## 5.5 Resumes

### resumes

- id
- user_id
- resume_label
- file_location
- file_type
- extraction_status
- confirmation_status
- created_at
- updated_at

### resume_versions

- id
- resume_id
- version_number
- original_file_location
- extracted_data
- confirmed_data
- optimization_status
- created_at
Never overwrite original uploaded resume files when generating optimized versions.

## 5.6 Job Sources and Companies

### job_sources

- id
- source_name
- source_type
- integration_status
- permissions_verified
- rate_limit_configuration
- created_at

### companies

- id
- company_name
- website
- domain
- company_description
- verification_status
- created_at
- updated_at

## 5.7 Job Listings

### job_listings

- id
- company_id
- source_id
- external_job_id
- job_title
- job_description
- required_skills
- preferred_skills
- experience_requirement
- education_requirement
- salary_min
- salary_max
- salary_currency
- salary_period
- salary_type
- location
- work_mode
- employment_type
- original_url
- posted_at
- expires_at
- discovered_at
- listing_status
- content_hash
Use appropriate uniqueness constraints and duplicate-detection logic.

## 5.8 Job Verification

### job_verifications

- id
- job_id
- risk_score
- risk_classification
- company_evidence
- domain_evidence
- recruiter_evidence
- application_url_evidence
- financial_risk_indicators
- description_risk_indicators
- verification_status
- verified_at
- model_version
- rules_version

### fraud_reports

- id
- job_id
- reporter_user_id
- report_category
- report_description
- evidence_location
- investigation_status
- resolution
- reviewed_by
- created_at
- updated_at
Verification evidence should be structured, traceable, and timestamped.

## 5.9 Job Matching

### job_matches

- id
- user_id
- job_id
- eligibility_status
- match_score
- skill_score
- education_score
- experience_score
- project_score
- role_score
- identified_strengths
- identified_gaps
- selected_resume_id
- selected_resume_version_id
- matching_model_version
- created_at
Use the appropriate unique constraint for each user-job matching result.

## 5.10 Recommendations

### job_recommendations

- id
- user_id
- job_id
- match_id
- notification_status
- recommendation_status
- approval_expiry
- created_at

## 5.11 Applications

### applications

- id
- user_id
- job_id
- selected_resume_id
- selected_resume_version_id
- submission_method
- application_status
- first_approved_at
- final_approved_at
- submitted_at
- failure_reason
- external_reference
- idempotency_key
- created_at
- updated_at

### application_documents

- id
- application_id
- document_type
- file_location
- version
- approved_at

### application_status_history

- id
- application_id
- previous_status
- new_status
- changed_by
- change_source
- created_at

## 5.12 Subscriptions and Payments

### subscription_plans

- id
- plan_name
- monthly_price
- daily_success_limit
- active

### subscriptions

- id
- user_id
- plan_id
- subscription_status
- provider_subscription_id
- started_at
- renewal_at
- cancelled_at

### payments

- id
- user_id
- subscription_id
- provider_payment_id
- amount
- currency
- payment_status
- verified_at
- created_at

## 5.13 Daily Quotas

### daily_quotas

- id
- user_id
- subscription_id
- local_date
- timezone
- daily_limit
- successful_count
- created_at
- updated_at
Enforce one quota record per user per local calendar day and the relevant subscription entitlement.

## 5.14 Notifications and Audit Logs

### notifications

- id
- user_id
- notification_type
- title
- message
- delivery_status
- read_at
- expires_at
- created_at

### audit_logs

- id
- actor_id
- actor_type
- action
- entity_type
- entity_id
- metadata
- created_at
Avoid storing passwords, payment credentials, or unnecessary sensitive information in audit logs.

---

# 6. DATABASE RELATIONSHIPS
Major relationships:

- User → Professional Profile: One-to-One.
- User → Preferences: One-to-One.
- User → Schedule: One-to-One or versioned One-to-Many.
- User → Resumes: One-to-Many.
- Resume → Resume Versions: One-to-Many.
- Company → Job Listings: One-to-Many.
- Job Source → Job Listings: One-to-Many.
- Job Listing → Verification Records: One-to-Many.
- User → Job Matches: One-to-Many.
- Job Listing → Job Matches: One-to-Many.
- User → Recommendations: One-to-Many.
- User → Applications: One-to-Many.
- Application → Application Documents: One-to-Many.
- Application → Status History: One-to-Many.
- User → Subscription: One-to-Many over time.
- User → Daily Quotas: One-to-Many.
- User → Notifications: One-to-Many.
Use foreign keys, indexes, appropriate uniqueness constraints, and transactional operations.

---

# 7. API DESIGN
Base path:

`/api/v1`

All APIs must use authenticated access where required, request validation, consistent response envelopes, and authorization checks.

## 7.1 Authentication APIs
MethodEndpointPurposePOST/auth/registerRegisterPOST/auth/verify-emailVerify emailPOST/auth/loginLoginPOST/auth/refreshRefresh sessionPOST/auth/logoutLogoutPOST/auth/forgot-passwordRequest resetPOST/auth/reset-passwordReset password
## 7.2 User and Profile APIs
MethodEndpointPurposeGET/users/meCurrent userPATCH/users/meUpdate accountDELETE/users/meDelete accountGET/profiles/meGet profilePUT/profiles/meUpdate profileGET/profiles/me/skillsList skillsPOST/profiles/me/skillsAdd skillPOST/profiles/me/educationAdd educationPOST/profiles/me/experienceAdd experiencePOST/profiles/me/projectsAdd project
## 7.3 Preference and Schedule APIs
MethodEndpointPurposeGET/preferencesGet preferencesPUT/preferencesUpdate preferencesGET/schedulesGet schedulePUT/schedulesUpdate schedulePOST/schedules/pausePause searchesPOST/schedules/resumeResume searches
## 7.4 Resume APIs
MethodEndpointPurposePOST/resumesUpload resumeGET/resumesList resumesGET/resumes/{id}Resume detailsGET/resumes/{id}/extractionExtracted dataPATCH/resumes/{id}/extractionCorrect extracted dataPOST/resumes/{id}/confirmConfirm resumeGET/resumes/{id}/versionsList versionsPOST/resumes/{id}/optimizeGenerate optimized draftDELETE/resumes/{id}Delete resume
## 7.5 Job APIs
MethodEndpointPurposeGET/jobsList available jobsGET/jobs/{id}Job detailsGET/jobs/{id}/verificationVerification reportPOST/jobs/{id}/reportReport suspicious listingGET/jobs/recommendationsUser recommendationsGET/jobs/recommendations/{id}Recommendation detailsPOST/jobs/recommendations/{id}/acceptFirst approvalPOST/jobs/recommendations/{id}/declineDecline recommendation
## 7.6 Application APIs
MethodEndpointPurposePOST/applications/preparePrepare applicationGET/applicationsList applicationsGET/applications/{id}Application detailsPUT/applications/{id}/documentsUpdate documentsPOST/applications/{id}/approve-finalFinal approvalPOST/applications/{id}/submitExecute permitted submissionPOST/applications/{id}/manualRecord manual applicationPOST/applications/{id}/retryUser-controlled retryPATCH/applications/{id}/statusUpdate statusGET/applications/{id}/historyStatus historySubmission endpoints must verify approval, permissions, duplicate state, and quota inside a controlled transactional workflow.

## 7.7 Subscription APIs
MethodEndpointPurposeGET/subscriptions/plansAvailable plansPOST/subscriptionsPurchase subscriptionGET/subscriptions/currentCurrent subscriptionPOST/subscriptions/upgradeUpgradePOST/subscriptions/downgradeDowngradePOST/subscriptions/cancelCancelGET/subscriptions/historyBilling historyGET/quotas/currentCurrent daily quota
## 7.8 Notification APIs
MethodEndpointPurposeGET/notificationsList notificationsPATCH/notifications/{id}/readMark as readPATCH/notifications/preferencesUpdate preferencesGET/notifications/summaryDaily summary
## 7.9 Admin APIs
MethodEndpointPurposeGET/admin/dashboardDashboard analyticsGET/admin/usersUser listPATCH/admin/users/{id}/statusAccount managementGET/admin/jobsJob managementPATCH/admin/jobs/{id}Listing managementGET/admin/fraud-reportsFraud reportsPATCH/admin/fraud-reports/{id}InvestigationGET/admin/job-sourcesSource managementGET/admin/subscriptionsSubscription monitoringGET/admin/applicationsApplication monitoringGET/admin/audit-logsAudit logsEvery admin endpoint must enforce specific permissions.

---

# 8. API RESPONSE FORMAT
Use a consistent JSON response structure.

Successful response:

```
{
  "success": true,
  "message": "Preferences retrieved successfully",
  "data": {
    "minimum_salary": 25000,
    "currency": "INR",
    "salary_period": "monthly"
  },
  "request_id": "uuid"
}
```
Error response:

```
{
  "success": false,
  "message": "Invalid request",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  },
  "request_id": "uuid"
}
```
Never expose internal stack traces or secrets in production responses.

---

# 9. JOB DISCOVERY ENGINE

## 9.1 Processing Flow

1. Scheduler identifies users with active schedules.
2. Checks each user's configured time window.
3. Creates an eligible search task.
4. Selects permitted job sources.
5. Fetches listings.
6. Normalizes the information.
7. Deduplicates listings.
8. Stores new or updated records.
9. Schedules verification.
10. Schedules matching.

## 9.2 Job Source Integration
Use a provider abstraction.

Each source adapter should implement:

- Source authentication where applicable.
- Listing retrieval.
- Pagination.
- Rate-limit handling.
- Error handling.
- Data normalization.
- Source-specific permission validation.
A source must not be enabled for production use until its intended access and usage are validated.

---

# 10. JOB AUTHENTICITY ENGINE

## 10.1 Architecture
The verification engine should combine:

1. Deterministic rule checks.
2. Company and domain evidence.
3. Official listing comparisons.
4. Application URL checks.
5. Recruiter evidence.
6. Payment-request detection.
7. Job-description analysis.
8. Reputation information.
9. User-submitted fraud reports.

## 10.2 Verification Pipeline
Job Listing
|
v
Collect Evidence
|
v
Company Verification
|
v
Domain and URL Checks
|
v
Official Listing Comparison
|
v
Recruiter and Content Analysis
|
v
Fraud Indicator Evaluation
|
v
Risk Classification
|
+-- Lower Risk
+-- Needs Review
+-- High Risk

## 10.3 Risk Scoring
Use a configurable evidence-based scoring model.

For example:

- Company evidence.
- Official listing evidence.
- Domain consistency.
- Recruiter evidence.
- Application destination.
- Financial fraud indicators.
- Content inconsistencies.
The system should distinguish positive evidence, negative evidence, missing evidence, and contradictory evidence.

A numerical risk score should only be displayed when the underlying model has been calibrated and evaluated.

An unverified listing must not automatically receive a high trust score.

Confirmed fraud indicators must override any otherwise positive aggregate score.

## 10.4 Fraud Engine Output
Example internal structure:

```
{
  "job_id": "uuid",
  "classification": "needs_review",
  "risk_score": null,
  "evidence": {
    "company": "partially_verified",
    "official_listing": "not_found",
    "recruiter": "unknown",
    "application_domain": "unverified"
  },
  "warnings": [
    "Official vacancy could not be located"
  ],
  "verified_at": "timestamp",
  "rules_version": "1.0"
}
```
The system must preserve the distinction between unknown, unverified, suspicious, and confirmed fraudulent.

---

# 11. AI JOB MATCHING ENGINE

## 11.1 Processing Stages

### Stage 1: Hard Eligibility
Use deterministic code for:

- Salary.
- Location.
- Work mode.
- Job type.
- Experience restrictions.
- Excluded companies.
- Required qualifications.
- Job expiry.
- Fraud-risk restrictions.

### Stage 2: Semantic Relevance
Use embeddings and structured extraction to compare:

- Skills.
- Responsibilities.
- Projects.
- Education.
- Experience.
- Job title.

### Stage 3: Weighted Scoring
An initial configurable model may use:

FactorExample weightSkills30%Experience20%Role relevance15%Project relevance15%Education10%Resume relevance10%These are initial engineering weights, not validated performance claims. They should be calibrated through evaluation data.

### Stage 4: Explainability
Generate:

- Matching qualifications.
- Missing skills.
- Relevant projects.
- Experience gaps.
- Resume recommendation explanation.

### Stage 5: Recommendation
Only jobs passing mandatory eligibility and authenticity policies enter the appropriate recommendation workflow.

---

# 12. RESUME INTELLIGENCE ENGINE

## 12.1 Processing Pipeline
Resume Upload
|
v
File Validation
|
v
Private Storage
|
v
Text Extraction
|
v
Structured Data Extraction
|
v
User Review
|
v
User Confirmation
|
v
Resume Indexing
|
v
Job Matching

## 12.2 Resume Comparison
For each eligible job:

1. Retrieve all relevant confirmed resumes.
2. Compare resume content against the job description.
3. Evaluate skills and experience.
4. Calculate resume relevance.
5. Select the best candidate.
6. Store the selected resume version.
7. Explain the selection.

## 12.3 Document Generation
Generated resume drafts and cover letters must:

- Use confirmed user information.
- Preserve factual accuracy.
- Avoid invented experience.
- Maintain version history.
- Require user approval before use.

---

# 13. USER SCHEDULER DESIGN

## 13.1 Scheduling Model
Do not create an independent permanent operating-system cron job for every user.

Instead:

- Store schedule configurations in PostgreSQL.
- Use a central scheduler.
- Identify due users.
- Evaluate local time and configured intervals.
- Enqueue background search tasks.
- Track execution history.

## 13.2 Scheduling Safety
Implement:

- Distributed task locks.
- Duplicate task prevention.
- Persistent task records.
- Safe recovery after outages.
- Timezone-aware calculations.
- Source-specific rate limits.
- Graceful pause and resume.
An active search window must never authorize searches outside the configured local-time window.

---

# 14. APPLICATION WORKFLOW ENGINE

## 14.1 Application State Machine
DISCOVERED
|
v
VERIFICATION
|
+-- HIGH RISK --> BLOCKED
|
+-- NEEDS REVIEW --> USER REVIEW
|
+-- LOWER RISK
|
v
MATCHED
|
v
RECOMMENDED
|
v
FIRST APPROVAL
|
v
PREPARATION
|
v
FINAL APPROVAL
|
v
SUBMISSION
/     
v       v
SUCCESS   FAILURE

A manual-application path must be available where automated submission is unsupported.

## 14.2 Submission Requirements
Before executing a submission:

- Confirm user identity.
- Confirm job eligibility.
- Confirm acceptable verification status.
- Confirm first approval.
- Confirm final approval.
- Confirm document versions.
- Confirm application is not duplicated.
- Confirm quota availability.
- Confirm submission integration permissions.
Use an idempotency key and a unique application constraint.

---

# 15. QUOTA ENGINE DESIGN

## 15.1 Quota Calculation
The quota engine shall determine the applicable daily limit using the user's active subscription.

Example:

Free: 1
Starter: 3
Basic: 10
Plus: 20
Pro: 30
Max: 50

## 15.2 Transactional Submission
The submission process must:

1. Lock or atomically reserve the relevant quota capacity.
2. Check the user's current daily limit.
3. Check duplicate application state.
4. Verify final approval.
5. Execute the authorized submission.
6. Confirm the outcome.
7. Increment successful count only after confirmed success.
8. Release any temporary reservation after failure.
9. Preserve the submission attempt in history.
Quota reservations must not count as successful applications.

## 15.3 Reset Logic
Use the user's local calendar date and configured timezone.

Store timestamps in UTC and derive the applicable local date for quota operations.

Do not use the server's local date as the user's quota date.

---

# 16. NOTIFICATION ENGINE
Support:

- In-app notifications.
- Email.
- Push notifications.
Notification processing should use background tasks.

Implement:

- Delivery tracking.
- Retry policies.
- Duplicate notification prevention.
- Expiry.
- User preferences.
- Daily summaries.
Notifications must not expose unnecessary sensitive resume information.

---

# 17. FRONTEND DESIGN

## 17.1 User Application Pages

### Authentication

- Registration.
- Login.
- Email verification.
- Password reset.

### Onboarding

- Personal information.
- Education.
- Skills.
- Experience.
- Job preferences.
- Salary.
- Schedule.
- Timezone.

### Dashboard

- Job discovery statistics.
- New recommendations.
- Application statistics.
- Daily quota.
- Recent activity.

### Profile

- Personal information.
- Education.
- Skills.
- Experience.
- Projects.

### Resume Management

- Resume upload.
- Resume categories.
- Extracted information.
- Confirmation.
- Resume versions.
- Optimization drafts.

### Job Recommendations

- Job list.
- Search and filters.
- Match score.
- Authenticity status.
- Job details.
- Resume selection.
- Approval actions.

### Applications

- Application history.
- Application status.
- Prepared documents.
- Final approval.
- Manual application.
- Failure details.

### Schedule Settings

- Start time.
- End time.
- Search interval.
- Timezone.
- Enable/disable.

### Subscription

- Plans.
- Payment.
- Current subscription.
- Daily quota.
- Billing history.

### Notifications

- Notification list.
- Read status.
- Preferences.

## 17.2 Admin Pages

- Admin dashboard.
- User management.
- Company management.
- Job management.
- Fraud investigation.
- Job-source management.
- Subscription management.
- Application monitoring.
- Notification monitoring.
- Audit logs.
- System settings.

## 17.3 Frontend Design Principles

- Responsive layouts.
- Accessible components.
- Consistent design system.
- Loading and error states.
- Clear approval confirmations.
- Transparent authenticity warnings.
- Secure document access.
- Role-based navigation.

---

# 18. SECURITY ARCHITECTURE

## 18.1 Authentication
Use secure authentication with:

- Password hashing.
- Short-lived access credentials.
- Secure refresh mechanisms.
- Session revocation.
- Email verification.
- Optional multi-factor authentication.

## 18.2 Tenant Isolation
Every user-owned database query must enforce authenticated ownership.

Never rely on a user-supplied user_id alone.

Use:

- Backend authorization checks.
- Database ownership constraints.
- PostgreSQL Row-Level Security where appropriate.
- Automated cross-tenant security tests.

## 18.3 File Security

- Validate actual file type.
- Restrict file size.
- Scan uploaded files.
- Store files privately.
- Use short-lived signed access URLs.
- Prevent public resume access.
- Sanitize extracted content.

## 18.4 AI Security

- Treat resumes and job descriptions as untrusted input.
- Prevent prompt injection from external job listings.
- Validate structured model outputs.
- Never let external content issue application commands.
- Prevent AI from bypassing eligibility rules.
- Restrict model access to necessary user data.

## 18.5 Payment Security

- Verify signed payment webhooks.
- Enforce idempotent payment processing.
- Never trust client-side payment confirmation.
- Never store raw card details.

---

# 19. EXTERNAL INTEGRATIONS
The system should use provider adapters.

## Job Integrations
Each adapter must document:

- Access method.
- API permissions.
- Allowed data usage.
- Rate limits.
- Authentication.
- Pagination.
- Terms and restrictions.

## AI Integrations
The AI abstraction should support configurable model providers.

Store:

- Model identifier.
- Prompt version.
- Structured output.
- Processing timestamp.
- Relevant evaluation metadata.

## Payment Integrations
Use server-side payment verification and webhook processing.

## Notification Integrations
Use provider abstractions for email and push delivery.

Do not tightly couple the application to a single external provider.

---

# 20. DEPLOYMENT ARCHITECTURE

## 20.1 Containerized Services
Initial deployment:

- Frontend container.
- FastAPI container.
- Celery worker container.
- Scheduler container.
- PostgreSQL.
- Redis.
- Reverse proxy.
- Private object storage integration.

## 20.2 Environments
Maintain:

- Development.
- Testing.
- Staging.
- Production.
Use independent credentials and databases for each environment.

## 20.3 CI/CD
Pipeline:

1. Code checkout.
2. Dependency installation.
3. Formatting and linting.
4. Static analysis.
5. Unit tests.
6. Integration tests.
7. Security checks.
8. Build containers.
9. Deploy to staging.
10. Run smoke tests.
11. Approve production deployment.
Database migrations must be version-controlled and tested before deployment.

## 20.4 Monitoring
Monitor:

- API response times.
- API error rates.
- Background task failures.
- Job-source availability.
- Search execution.
- Verification processing.
- AI processing latency.
- Payment webhooks.
- Notification delivery.
- Quota accuracy.
- Storage utilization.

---

# 21. TESTING STRATEGY

## Unit Tests

- Salary conversion.
- Eligibility rules.
- Matching calculations.
- Resume validation.
- Quota calculation.
- Timezone calculations.
- Fraud indicator rules.

## Integration Tests

- Database operations.
- Authentication.
- File storage.
- Job-source adapters.
- AI integrations.
- Payment webhooks.
- Notifications.

## Security Tests

- Cross-user access.
- Admin authorization.
- File access restrictions.
- Authentication bypass attempts.
- Prompt injection.
- Sensitive data exposure.

## End-to-End Tests

- Registration to onboarding.
- Resume upload to confirmation.
- Job discovery to recommendation.
- Recommendation to final approval.
- Submission success and failure.
- Subscription purchase.
- Daily quota reset.
- Fraud reporting.

## AI Evaluation

- Resume extraction accuracy.
- Job extraction accuracy.
- Match relevance.
- Resume selection quality.
- Fraud detection precision and recall.
- Grounded document generation.
Fraud detection must be evaluated against labeled examples and false-positive/false-negative costs before its classifications are used for automated blocking.

---

# 22. IMPLEMENTATION SEQUENCE
The engineering team should follow this order:

1. Repository setup and development environment.
2. Database setup and migrations.
3. Authentication.
4. User profiles.
5. User preferences.
6. Configurable scheduling.
7. Resume management.
8. Job-source abstraction.
9. Job ingestion.
10. Deduplication.
11. Authenticity verification.
12. Job matching.
13. Resume selection.
14. Recommendation notifications.
15. Approval workflows.
16. Application preparation.
17. Authorized submission integrations.
18. Quota management.
19. Subscription and payments.
20. Admin dashboard.
21. Analytics.
22. Security testing.
23. Production deployment.
The MVP should prioritize reliable job discovery, personalized matching, job verification, resume selection, and manual application support before depending on external application automation.

---

# 23. TECHNICAL DECISIONS AND CONSTRAINTS

1. Start with a modular monolith rather than unnecessary microservices.
2. Use PostgreSQL as the primary relational database.
3. Use Redis and Celery for background processing.
4. Store all user-specific settings independently.
5. Use UTC timestamps and timezone-aware local scheduling.
6. Separate deterministic eligibility from AI ranking.
7. Separate job relevance from authenticity assessment.
8. Preserve original resumes.
9. Version generated documents.
10. Require two-stage application approval.
11. Count only successful assisted submissions.
12. Use transactional quota handling.
13. Use permitted external integrations.
14. Enforce tenant isolation.
15. Maintain auditable processing records.
16. Validate all AI-generated structured data.
17. Keep sensitive information private.

---

# 24. FUTURE SCALABILITY
The architecture should support future expansion into:

- Multiple AI model providers.
- Additional job sources.
- More countries and currencies.
- Additional languages.
- Advanced career analytics.
- Interview preparation.
- Skill recommendations.
- Recruiter communication assistance.
- Mobile applications.
- Dedicated microservices where justified by scale.
**END OF TECHNICAL DESIGN DOCUMENT – VERSION 1.0**