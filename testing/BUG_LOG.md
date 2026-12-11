# Bug Log — Job Portal

Possible defects found during static code review of the backend source.  
**None of these have been verified against a running app yet.**  
Each entry's Status is "Not verified yet" — update it to "Confirmed" or "Not reproduced" after you run the tests.

---

## BUG-01 — Resume extra fields silently dropped by Mongoose strict mode

| Field | Value |
|---|---|
| **Severity** | Medium |
| **Module** | Student — Resume Upload |
| **File** | `backend/controllers/studentController.js` → `uploadResume` handler |
| **Status** | Not verified yet |  
The `StudentProfile` schema (`backend/models/StudentProfile.js`) only declares `resume: { public_id: String, url: String }`.  
Mongoose's default strict mode silently discards any key not in the schema, so `filename`, `originalName`, and `uploadedAt` are never saved to MongoDB.

**Impact**  
The same handler later tries to delete the old file from disk using `profile.resume.filename` before saving the new one. Because `filename` was never persisted, `profile.resume.filename` is always `undefined`. The `fs.unlink` call is skipped every time, so old resume files accumulate on disk and are never cleaned up.

**Reproduction**  
1. Upload a resume as a student — HTTP 200 is returned.  
2. Upload a second resume — no error, but the first file still exists in `uploads/resumes/`.  
3. Query the DB directly: `profile.resume` has only `{ url: "..." }`, no `filename`.

**Fix**  
Add `filename`, `originalName`, and `uploadedAt` to the `StudentProfile` schema's `resume` subdocument, or switch to Cloudinary (which uses `public_id`) consistently.

---

## BUG-02 — `applicationsCount` not updated when a student's account is deleted

| Field | Value |
|---|---|
| **Severity** | Low |
| **Module** | Admin — Delete User |
| **File** | `backend/controllers/adminController.js` → `deleteUser` handler |
| **Status** | Not verified yet |

**Description**  
When an admin deletes a student account, the handler deletes the student's `Application` documents but does not decrement `applicationsCount` on the corresponding `Job` documents.

**Impact**  
Job listings show inflated applicant counts. An employer's dashboard stat ("total applications") will also overcount because the applications are gone but the counter on each job was never rolled back.

**Reproduction**  
1. Student applies for a job — `job.applicationsCount` becomes 1.  
2. Admin deletes the student — `Application` record is removed.  
3. `GET /api/employer/jobs/:id` still shows `applicationsCount: 1`.

**Fix**  
After deleting the student's applications, run a bulk update:
```js
await Job.updateMany(
  { _id: { $in: deletedApplications.map(a => a.job) } },
  { $inc: { applicationsCount: -1 } }
);
```

---

## BUG-03 — `applicationsCount` race condition under concurrent requests

| Field | Value |
|---|---|
| **Severity** | Medium |
| **Module** | Student — Apply for Job |
| **File** | `backend/controllers/studentController.js` → `applyJob` handler |
| **Status** | Not verified yet — code review finding only; requires concurrent load to reproduce |

**Description**  
The apply handler increments the counter with a read-modify-write pattern:
```js
job.applicationsCount += 1;
await job.save();
```
If two students submit applications for the same job at the same millisecond, both reads return the same value (e.g. 5), both increment to 6, and both save 6 — the second application is counted but the counter only reflects one increment.

**Impact**  
Under normal load this is unlikely, but it is a data integrity issue that becomes visible during load testing or bursts.

**Fix**  
Use MongoDB's atomic `$inc` operator instead of a Mongoose save:
```js
await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });
```

---

## BUG-04 — Job status auto-expiry is lazy (no background job)

| Field | Value |
|---|---|
| **Severity** | Low |
| **Module** | Jobs |
| **File** | `backend/models/Job.js` → `pre('save')` hook |
| **Status** | Not verified yet |

**Description**  
The `Job` model sets `status = 'expired'` only inside a `pre('save')` hook. A job whose `applicationDeadline` passes is never automatically marked expired unless something triggers a save on that document. Until then, the DB record still has `status: 'active'`.

**Impact**  
- `GET /api/jobs` (public) filters by `status: 'active'` AND `applicationDeadline >= now`, so the public list is correct — expired-deadline jobs do not appear.  
- However, `GET /api/admin/jobs` and employer job lists query by `postedBy` only, with no deadline filter, so they will show stale `active` status for jobs that are functionally expired.  
- Dashboard stats count `active` jobs by the `status` field, which will be over-reported until something triggers a save.

**Fix**  
Add a MongoDB query-level filter or run a scheduled task (e.g. a cron using `node-cron`) that periodically calls:
```js
await Job.updateMany(
  { status: 'active', applicationDeadline: { $lt: new Date() } },
  { $set: { status: 'expired' } }
);
```

---

## BUG-05 — `ViewApplicants.jsx` hardcodes `http://localhost:4000` for resume link

| Field | Value |
|---|---|
| **Severity** | High |
| **Module** | Frontend — Employer / View Applicants |
| **File** | `frontend/src/pages/employer/ViewApplicants.jsx` |
| **Status** | Not verified yet |

**Description**  
The resume download anchor is built as:
```jsx
href={`http://localhost:4000${app.studentProfile.resume.url}`}
```
This hardcodes the backend origin, so the link breaks in any environment other than a local developer machine (staging, production, Docker, any other port).

**Impact**  
Employers cannot view applicant resumes in any deployed environment.

**Fix**  
Use the relative path that the backend already exposes:
```jsx
href={app.studentProfile.resume.url}
```
The URL stored in the DB is already `/uploads/resumes/<filename>`, which is served correctly by both the Express static middleware (dev) and the nginx `/uploads/` proxy block (production/Docker).

---

## BUG-06 — Admin registration is possible if `role` validation is bypassed

| Field | Value |
|---|---|
| **Severity** | Medium |
| **Module** | Auth — Register |
| **File** | `backend/controllers/authController.js` → `register` handler |
| **Status** | Not verified yet |

**Description**  
The `register` controller explicitly rejects `role === 'admin'` with a 400 error. However, the `User` model's `role` field accepts `'admin'` as a valid enum value with no additional guard. If the controller check were ever removed or bypassed (e.g. through a future refactor or middleware short-circuit), the model itself would happily create an admin account.

**Impact**  
Defense-in-depth concern. Currently unexploitable via the API, but a single-line controller change would open privilege escalation.

**Fix**  
Add a schema-level restriction: set the `role` enum in `User.js` to only `['student', 'employer']` for the registration path, or add a custom validator that prevents `role: 'admin'` from being set via the API. At minimum, document that admin accounts must only be seeded directly.

---

*Last reviewed: static analysis of commit on main branch.*
