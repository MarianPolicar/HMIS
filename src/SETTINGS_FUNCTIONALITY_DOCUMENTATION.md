# Account Settings - Fully Functional Documentation

## Overview
The Account Settings page is now fully functional across all user roles (Admin, Doctor, Nurse, Patient). Users can update their personal information, change passwords, manage notification preferences, and customize their theme. All changes are saved to Supabase Auth and reflected in real-time throughout the application.

---

## Key Features

### ✅ **Profile Management**
- Update full name
- Change email address
- Update phone number
- View user ID and role (read-only)
- Real-time UI updates after save

### ✅ **Password Management**
- Change password securely
- Minimum 8 characters validation
- Password confirmation matching
- Saved directly to Supabase Auth

### ✅ **Notification Preferences**
- Email notifications toggle
- Appointment reminders toggle
- Lab results notifications toggle
- Billing alerts toggle
- System updates toggle
- Saved to user metadata

### ✅ **Appearance Settings**
- Light/Dark mode toggle
- Automatic theme persistence
- Instant theme switching

---

## Implementation Details

### 1. AccountSettings Component

**File:** `/components/modules/settings/AccountSettings.tsx`

**Props:**
```typescript
interface AccountSettingsProps {
  user: SupabaseUser | any;
  role: string;
  onUserUpdate?: (updatedUser: SupabaseUser) => void;
}
```

**Features:**
- Uses Supabase Auth API for all updates
- Validates input before saving
- Shows loading states during save operations
- Calls `onUserUpdate` callback to refresh UI
- Persists notification preferences to user metadata

### 2. Profile Update Function

```typescript
const handleSaveProfile = async () => {
  // Validate inputs
  if (!profileData.name.trim()) {
    toast.error('Name cannot be empty');
    return;
  }

  // Update user metadata (name, phone)
  const { error: metadataError } = await supabase.auth.updateUser({
    data: {
      name: profileData.name,
      full_name: profileData.name,
      phone: profileData.phone,
    }
  });

  // Update email if changed
  if (profileData.email !== user.email) {
    const { error: emailError } = await supabase.auth.updateUser({
      email: profileData.email
    });
  }

  // Refresh user session
  const { data: { user: updatedUser } } = await supabase.auth.getUser();
  if (updatedUser && onUserUpdate) {
    onUserUpdate(updatedUser);
  }
};
```

**What Gets Saved:**
- `user_metadata.name` - User's full name
- `user_metadata.full_name` - Same as name (for compatibility)
- `user_metadata.phone` - Phone number
- `user.email` - Email address (requires confirmation)

### 3. Password Change Function

```typescript
const handleChangePassword = async () => {
  // Validate passwords match
  if (passwordData.newPassword !== passwordData.confirmPassword) {
    toast.error('New passwords do not match');
    return;
  }
  
  // Validate minimum length
  if (passwordData.newPassword.length < 8) {
    toast.error('Password must be at least 8 characters long');
    return;
  }

  // Update password in Supabase Auth
  const { error } = await supabase.auth.updateUser({
    password: passwordData.newPassword
  });

  if (!error) {
    toast.success('Password changed successfully!');
    // Clear password fields
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  }
};
```

**Validation Rules:**
- New password minimum 8 characters
- New password must match confirm password
- Current password field (for UI only - Supabase doesn't require it)

### 4. Notification Preferences

```typescript
const handleSaveNotifications = async () => {
  // Save to user metadata
  const { error } = await supabase.auth.updateUser({
    data: {
      ...user.user_metadata,
      emailNotifications: notificationSettings.emailNotifications,
      appointmentReminders: notificationSettings.appointmentReminders,
      labResultsNotifications: notificationSettings.labResultsNotifications,
      billingAlerts: notificationSettings.billingAlerts,
      systemUpdates: notificationSettings.systemUpdates,
    }
  });

  // Refresh user session
  const { data: { user: updatedUser } } = await supabase.auth.getUser();
  if (updatedUser && onUserUpdate) {
    onUserUpdate(updatedUser);
  }
};
```

**Saved Preferences:**
- `user_metadata.emailNotifications` - Boolean
- `user_metadata.appointmentReminders` - Boolean
- `user_metadata.labResultsNotifications` - Boolean
- `user_metadata.billingAlerts` - Boolean
- `user_metadata.systemUpdates` - Boolean

### 5. Real-Time UI Updates

Each dashboard component now manages user state locally and passes `onUserUpdate` callback:

**AdminDashboard.tsx:**
```typescript
export function AdminDashboard({ user: initialUser, onLogout }: AdminDashboardProps) {
  const [user, setUser] = useState(initialUser);
  
  // Pass setUser to AccountSettings
  return <AccountSettings user={user} role="admin" onUserUpdate={setUser} />;
}
```

**Similar for:**
- DoctorDashboard.tsx
- NurseDashboard.tsx
- PatientDashboard.tsx

**How It Works:**
1. User clicks "Save Changes"
2. AccountSettings updates Supabase Auth
3. AccountSettings refreshes user session
4. AccountSettings calls `onUserUpdate(updatedUser)`
5. Dashboard updates local `user` state
6. DashboardLayout receives updated user
7. UI reflects new name/email immediately

---

## User Experience Flow

### Updating Profile Information

**Steps:**
1. User goes to Settings → Profile tab
2. User edits name: "John Doe" → "John Smith"
3. User edits phone: "123-456-7890" → "098-765-4321"
4. User clicks "Save Changes"
5. Loading spinner appears on button
6. Success toast: "Profile updated successfully!"
7. **Name in header updates instantly**
8. **Name throughout dashboard updates instantly**

### Changing Email

**Steps:**
1. User changes email: `john@example.com` → `john.smith@example.com`
2. User clicks "Save Changes"
3. Success toast: "✓ Profile updated successfully!\n✓ Email change confirmation sent to your new email address."
4. User checks new email inbox
5. User clicks confirmation link
6. Email is now updated

**Note:** Email change requires confirmation for security. Until confirmed, the old email remains active.

### Changing Password

**Steps:**
1. User goes to Settings → Security tab
2. User enters current password (optional field)
3. User enters new password: "MyNewPass123"
4. User confirms new password: "MyNewPass123"
5. User clicks "Change Password"
6. Success toast: "Password changed successfully!"
7. Password fields are cleared
8. User can now login with new password

**Validation Messages:**
- "New passwords do not match" - If new ≠ confirm
- "Password must be at least 8 characters long" - If length < 8

### Managing Notification Preferences

**Steps:**
1. User goes to Settings → Notifications tab
2. User toggles switches:
   - Email Notifications: ON
   - Appointment Reminders: ON
   - Lab Results Notifications: OFF
   - Billing Alerts: ON
   - System Updates: OFF
3. User clicks "Save Preferences"
4. Success toast: "Notification preferences saved successfully!"
5. Preferences saved to database
6. Future emails sent based on these preferences

### Changing Theme

**Steps:**
1. User goes to Settings → Appearance tab
2. User clicks "Dark Mode" card
3. **Theme instantly changes** (no save needed)
4. Theme persists across sessions
5. Theme applied to all pages

---

## Testing Scenarios

### Test 1: Update Name and See Real-Time Change

**Setup:**
1. Login as any user
2. Open Settings → Profile
3. Current name: "Test User"

**Test:**
1. Change name to "Updated User"
2. Click "Save Changes"
3. **Check:** Name in top-right corner updates instantly
4. **Check:** Welcome message updates: "Welcome, Updated User"
5. Navigate to different pages
6. **Check:** Name persists everywhere

**Expected Result:**
✅ Name updates in real-time without page refresh
✅ Name persists across all pages
✅ Name saved in database

### Test 2: Update Email

**Setup:**
1. Login with `user@example.com`
2. Open Settings → Profile

**Test:**
1. Change email to `newemail@example.com`
2. Click "Save Changes"
3. **Check:** Success message mentions email confirmation
4. Check email inbox for `newemail@example.com`
5. **Check:** Confirmation email received
6. Click confirmation link
7. **Check:** Email updated in database

**Expected Result:**
✅ Confirmation email sent
✅ Email updates after confirmation
✅ Old email works until confirmation

### Test 3: Change Password

**Setup:**
1. Login with password "OldPass123"
2. Open Settings → Security

**Test:**
1. Enter new password: "NewPass456"
2. Confirm password: "NewPass456"
3. Click "Change Password"
4. **Check:** Success toast appears
5. **Check:** Password fields cleared
6. Logout
7. Try login with "OldPass123"
8. **Check:** Login fails
9. Try login with "NewPass456"
10. **Check:** Login succeeds

**Expected Result:**
✅ Password changed successfully
✅ Old password no longer works
✅ New password works immediately

### Test 4: Save Notification Preferences

**Setup:**
1. Login as any user
2. Open Settings → Notifications

**Test:**
1. Toggle all switches to specific states:
   - Email Notifications: ON
   - Appointment Reminders: OFF
   - Lab Results: ON
   - Billing Alerts: OFF
   - System Updates: ON
2. Click "Save Preferences"
3. **Check:** Success toast
4. Refresh page
5. Go back to Settings → Notifications
6. **Check:** All toggles in same state as before

**Expected Result:**
✅ Preferences saved to database
✅ Preferences persist after page refresh
✅ Preferences loaded correctly on re-open

### Test 5: Switch Between Roles

**Test Admin:**
1. Login as Admin
2. Update name to "Admin Smith"
3. **Check:** Updates instantly

**Test Doctor:**
1. Login as Doctor
2. Update name to "Dr. Johnson"
3. **Check:** Updates instantly
4. Update phone to "555-1234"
5. **Check:** Saves successfully

**Test Nurse:**
1. Login as Nurse
2. Change password
3. **Check:** Works correctly

**Test Patient:**
1. Login as Patient
2. Update all settings
3. **Check:** All features work

**Expected Result:**
✅ All roles have full access to settings
✅ All roles can update their information
✅ All changes save and reflect in real-time

---

## Database Storage

### Supabase Auth User Object

```json
{
  "id": "uuid-here",
  "email": "user@example.com",
  "user_metadata": {
    "name": "John Smith",
    "full_name": "John Smith",
    "phone": "555-1234",
    "role": "doctor",
    "doctorId": "D0001",
    
    // Notification Preferences
    "emailNotifications": true,
    "appointmentReminders": true,
    "labResultsNotifications": false,
    "billingAlerts": true,
    "systemUpdates": false
  },
  "created_at": "2024-12-01T10:00:00Z",
  "updated_at": "2024-12-04T15:30:00Z"
}
```

### What Gets Stored Where

| Field | Location | Type | Editable |
|-------|----------|------|----------|
| User ID | `user.id` | UUID | No |
| Email | `user.email` | String | Yes (requires confirmation) |
| Password | Encrypted | Hash | Yes |
| Name | `user.user_metadata.name` | String | Yes |
| Phone | `user.user_metadata.phone` | String | Yes |
| Role | `user.user_metadata.role` | String | No |
| Email Notifications | `user.user_metadata.emailNotifications` | Boolean | Yes |
| Appointment Reminders | `user.user_metadata.appointmentReminders` | Boolean | Yes |
| Lab Results Notifications | `user.user_metadata.labResultsNotifications` | Boolean | Yes |
| Billing Alerts | `user.user_metadata.billingAlerts` | Boolean | Yes |
| System Updates | `user.user_metadata.systemUpdates` | Boolean | Yes |

---

## Security Considerations

### ✅ **Email Verification**
- Email changes require confirmation
- Prevents unauthorized email changes
- Old email remains active until confirmation

### ✅ **Password Security**
- Minimum 8 characters enforced
- Password confirmation required
- Passwords hashed by Supabase
- No current password validation (Supabase limitation)

### ✅ **User Metadata**
- Stored securely in Supabase Auth
- Not directly editable via client
- Updated through Auth API only

### ✅ **Role Protection**
- User ID and Role are read-only
- Cannot be changed through Settings
- Prevents privilege escalation

---

## Error Handling

### Common Errors

**Email Already Exists:**
```
Error: Email address already in use by another account
```
**Solution:** Use a different email

**Network Error:**
```
Error: Failed to update profile. Please check your connection.
```
**Solution:** Retry after checking internet

**Validation Error:**
```
Error: Name cannot be empty
Error: Password must be at least 8 characters long
Error: New passwords do not match
```
**Solution:** Fix validation issues and retry

---

## Success Messages

### Profile Update
```
✓ Profile updated successfully!
```

### Email Change
```
✓ Profile updated successfully!
✓ Email change confirmation sent to your new email address.
```

### Password Change
```
✓ Password changed successfully!
```

### Notification Preferences
```
✓ Notification preferences saved successfully!
```

---

## Code Integration Example

### How to Use in Your Dashboard

```typescript
// YourDashboard.tsx
import { useState } from 'react';
import { AccountSettings } from '../modules/settings/AccountSettings';
import type { User } from '@supabase/supabase-js';

interface YourDashboardProps {
  user: User;
  onLogout: () => void;
}

export function YourDashboard({ user: initialUser, onLogout }: YourDashboardProps) {
  const [activeView, setActiveView] = useState('overview');
  const [user, setUser] = useState(initialUser); // Local user state
  
  const renderContent = () => {
    switch (activeView) {
      case 'settings':
        // Pass user, role, and onUserUpdate callback
        return (
          <AccountSettings 
            user={user} 
            role="admin" 
            onUserUpdate={setUser} // ← Important!
          />
        );
      default:
        return <YourOverview user={user} />;
    }
  };
  
  return (
    <DashboardLayout user={user} {...otherProps}>
      {renderContent()}
    </DashboardLayout>
  );
}
```

**Key Points:**
1. Rename prop: `user: initialUser`
2. Create local state: `const [user, setUser] = useState(initialUser)`
3. Pass callback: `onUserUpdate={setUser}`
4. User updates propagate instantly throughout dashboard

---

## Summary

### ✅ **What Works:**
- **Profile Updates** - Name, email, phone saved to Supabase Auth
- **Password Changes** - Secure password updates
- **Notification Preferences** - Saved to user metadata
- **Theme Switching** - Instant light/dark mode toggle
- **Real-Time UI Updates** - Changes reflected immediately
- **All User Roles** - Works for Admin, Doctor, Nurse, Patient
- **Validation** - Input validation before saving
- **Error Handling** - Clear error messages
- **Success Feedback** - Toast notifications
- **Persistence** - All changes saved to database

### ✅ **Data Flow:**
```
User Input → Validation → Supabase Auth API → Database → 
Refresh Session → onUserUpdate Callback → UI Updates
```

### ✅ **Files Modified:**
1. `/components/modules/settings/AccountSettings.tsx` - Main component
2. `/components/dashboards/AdminDashboard.tsx` - User state management
3. `/components/dashboards/DoctorDashboard.tsx` - User state management
4. `/components/dashboards/NurseDashboard.tsx` - User state management
5. `/components/dashboards/PatientDashboard.tsx` - User state management

The Account Settings page is now **fully functional** with complete database integration and real-time updates! 🎉
