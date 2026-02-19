# College Event Management - Report Form Update Summary

## Changes Made

### 1. **report_form.html** – Updated Form Layout & File Inputs
**What changed:**
- ✅ **Removed** "Attendance list" row from **Proofs & Documents** section
- ✅ **Added** file inputs to each **Sub-Activity**:
  - Brochure upload (accepts PDF, images)
  - Attendance upload (accepts images, PDF)
- ✅ Added client-side form validation:
  - File type validation (JPEG, PNG, PDF, WebP only)
  - File size validation before upload
- ✅ Added **"Submit & Upload Files"** button (green, next to Save button)
- ✅ Added `submitAndUpload()` function that:
  - Validates all selected files
  - Calls Firebase upload via `saveActivityWithUploads()`
  - Provides user feedback on successful submission

**File limits (to stay within Firebase free plan):**
```javascript
MAX_ATTENDANCE_SIZE = 2 MB
MAX_BROCHURE_SIZE = 5 MB
ALLOWED_TYPES = [JPEG, PNG, PDF, WebP]
```

---

### 2. **report.js** – Added Firebase Storage Upload Logic
**What changed:**
- ✅ **Imports added**: `storage`, `uploadBytes`, `getDownloadURL` from Firebase
- ✅ **New functions**:
  - `compressImage()` – Downscales images (>2000px → 2000px) and compresses to 75% JPEG quality
  - `validateAndPrepareFile()` – Validates MIME type, file size, and compresses images
  - `uploadFileToStorage()` – Uploads file to Firebase Storage, returns metadata (URL, size, type, timestamp)
  - `uploadPendingFiles()` – Batch uploads all pending files with error handling
  - `updateSubActivitiesWithUploads()` – Merges uploaded file metadata into sub-activity data

- ✅ **Report view updated** to include brochure/attendance links in sub-activity HTML:
  ```html
  <a href="[brochure.url]" target="_blank">📄 Brochure</a>
  <a href="[attendance.url]" target="_blank">📸 Attendance</a>
  ```

- ✅ Exports: `uploadPendingFiles`, `updateSubActivitiesWithUploads`, `validateAndPrepareFile`, file size constants

---

### 3. **data.js** – Added Firebase Integration & Save Logic
**What changed:**
- ✅ **Imports added**: `storage`, `uploadBytes`, `getDownloadURL` from Firebase
- ✅ **New functions** (duplicated from report.js for flexibility):
  - `compressImage()` – Client-side image compression
  - `validateAndPrepareFile()` – File validation + compression
  - `uploadFileToStorage()` – Firebase Storage upload
  - `uploadPendingFiles()` – Batch upload handler
  - **`saveActivityWithUploads()`** – Main integration function that:
    1. Saves activity data to Firestore
    2. Uploads all pending files to Firebase Storage
    3. Updates sub-activities with file metadata URLs
    4. Returns activity ID

**Workflow:**
```
report_form.html (form) 
  → submitAndUpload() 
  → data.js: saveActivityWithUploads() 
    → Firestore: save activity data
    → Firebase Storage: upload files + get URLs
    → Firestore: update sub-activities with file metadata
    → Returns activity ID
```

---

### 4. **firebase/firebase.js** – Already Ready
- ✅ Already exports `storage` for use in other modules
- ✅ Firebase Storage enabled and configured
- ✅ Project: `college-event-management-9edb5`

---

## Database Schema Changes

### Firestore Collection: `activities`

**Before:**
```javascript
{
  dept: "...",
  activity: "...",
  subs: [
    {
      title: "...",
      date: "...",
      brochureName: "file.pdf",  // ❌ Name only, no URL/metadata
      attendanceName: "file.jpg"  // ❌ Name only
    }
  ]
}
```

**After:**
```javascript
{
  dept: "...",
  activity: "...",
  subs: [
    {
      title: "...",
      date: "...",
      uploads: {
        brochure: {
          name: "file.pdf",
          url: "https://firebasestorage.googleapis.com/...",
          size: 1024000,
          type: "application/pdf",
          uploadedAt: "2026-02-13T10:30:00Z"
        },
        attendance: {
          name: "attendance.jpg",
          url: "https://firebasestorage.googleapis.com/...",
          size: 512000,
          type: "image/jpeg",
          uploadedAt: "2026-02-13T10:30:00Z"
        }
      }
    }
  ]
}
```

---

## File Storage Structure (Firebase Storage)

```
gs://college-event-management-9edb5.appspot.com/
└── reports/
    └── [activityId]/
        ├── activity_[activityId]_sub0_brochure_1675000000000.pdf
        ├── activity_[activityId]_sub0_attendance_1675000000001.jpg
        ├── activity_[activityId]_sub1_brochure_1675000000002.pdf
        └── activity_[activityId]_sub1_attendance_1675000000003.jpg
```

---

## User Workflow

### Scenario: Add Sub-Activity with Files

1. **Form Filling:**
   - User fills Main Activity section
   - User clicks **"Yes"** → Add Sub Activity
   - User fills programme details, competition info, etc.
   - User selects **Brochure file** (PDF/Image, <5MB)
   - User selects **Attendance file** (Image/PDF, <2MB)

2. **Saving:**
   - Option A: Click **"Save Activity"** → Saves form to localStorage only; files held in memory
   - Option B: Click **"Submit & Upload Files"** (RECOMMENDED) 
     - Files are validated (type, size)
     - Images are compressed client-side (if >2000px)
     - Activity data + files uploaded to Firebase
     - Sub-activities updated with download URLs
     - Success message + redirect to activities page

3. **Viewing:**
   - User opens activity in report view (`report.js`)
   - Sub-activity section shows:
     - Title, date, participants
     - **[📄 Brochure]** and **[📸 Attendance]** clickable links
   - Links point to downloadable files in Firebase Storage

---

## Error Handling

| Scenario | Error Message |
|----------|---------------|
| Wrong file type | "Invalid file type: `video/mp4`. Allowed: JPEG, PNG, PDF, WebP" |
| File too large | "Attendance file too large. Max: 2MB. Got: 3.5MB" |
| Network error | "Error uploading activity: [network error message]" |
| Storage quota exceeded | "Error uploading activity: quota exceeded" |

---

## Security Notes

### Firebase Storage Rules (Recommended)
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /reports/{allPaths=**} {
      // Only authenticated users can upload
      allow write: if request.auth != null;
      // Only authenticated users can read
      allow read: if request.auth != null;
    }
  }
}
```

### Best Practices Implemented
✅ Client-side file type validation  
✅ Client-side file size validation  
✅ Client-side image compression (no large files stored in Firebase)  
✅ Secure file naming with timestamp (prevents overwrites)  
✅ Metadata stored separately (Firestore) from files (Storage)  
✅ Download URLs stored (no direct file access needed from client)  

---

## Firebase Quota Impact (Free Plan)

**Monthly Storage:**
- 2MB attendance + 5MB brochure per sub-activity = ~7MB per sub-activity
- ~1000 activities = ~7GB usage (well under 1TB free tier)

**Download Traffic:**
- ~7KB per file metadata = negligible
- Free tier: 1GB/month download included (easily accommodated)

**Firestore:**
- ~2KB per activity metadata = negligible
- Free tier: 50K reads/month (easily accommodated)

---

## Testing Checklist

- [ ] Upload brochure (PDF) to sub-activity
- [ ] Upload attendance (JPEG) to sub-activity
- [ ] Click "Submit & Upload Files" → Success message
- [ ] Open activity in report view → See brochure/attendance links
- [ ] Click brochure link → File downloads
- [ ] Click attendance link → File downloads
- [ ] Try uploading file >2MB (attendance) → Error message
- [ ] Try uploading file >5MB (brochure) → Error message
- [ ] Try uploading .mp4 file → Error message
- [ ] Add multiple sub-activities with files → All upload successfully

---

## Future Enhancements

1. **Progress bar** during file uploads
2. **Drag-and-drop** file upload UI
3. **Image preview** before upload
4. **Bulk file operations** (zip download)
5. **File versioning** (upload new attendance/brochure, keep history)
6. **Expiration policy** (auto-delete files >6 months old)
7. **Bandwidth optimization** (CDN caching, image resizing on-demand)

---

## Support

For issues with uploads:
1. Check Firebase Storage rules are set to allow authenticated uploads
2. Verify user is logged in (check Firebase Auth)
3. Check file size and type before clicking Submit
4. Check browser console for detailed error messages
5. Ensure Firebase Storage is enabled in project settings
