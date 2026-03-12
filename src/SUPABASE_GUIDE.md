# 📊 Supabase Dashboard Guide

## How to View Your Data in Supabase

### Step 1: Access Supabase Dashboard
1. Go to [https://supabase.com](https://supabase.com)
2. Login to your account
3. Select your HMIS project

### Step 2: Navigate to Table Editor
```
Dashboard → Table Editor (left sidebar) → kv_store_7b5040f6
```

### Step 3: What You'll See

#### Table Structure
```
┌──────────────────────────────────────┬────────────────────────────────────┐
│ key (text)                           │ value (jsonb)                      │
├──────────────────────────────────────┼────────────────────────────────────┤
│ patient:P2024-0001                   │ { "id": "P2024-0001", ...  }      │
│ patient:P2024-0002                   │ { "id": "P2024-0002", ...  }      │
│ doctor:D0001                         │ { "id": "D0001", ...  }           │
│ appointment:APT-000001               │ { "id": "APT-000001", ...  }      │
└──────────────────────────────────────┴────────────────────────────────────┘
```

### Step 4: View Patient Data

Click on any patient row to expand the JSON:

```json
{
  "id": "P2024-0001",
  "name": "John Smith",
  "firstName": "John",
  "lastName": "Smith",
  "age": 45,
  "gender": "Male",
  "phone": "+1 234 567 8900",
  "email": "john.smith@example.com",
  "address": "123 Main St, Anytown, USA",
  "bloodGroup": "A+",
  "emergencyContact": "+1 234 567 8901",
  "status": "Active",
  "admissionStatus": "Outpatient",
  "lastVisit": "2024-11-22",
  "createdAt": "2024-11-22T10:30:00.000Z",
  "updatedAt": "2024-11-22T10:30:00.000Z"
}
```

### Step 5: Filter Data

Use the filter button to view specific data:

**Filter by prefix:**
```
key LIKE 'patient:%'     → Shows all patients
key LIKE 'doctor:%'      → Shows all doctors
key LIKE 'appointment:%' → Shows all appointments
key LIKE 'invoice:%'     → Shows all invoices
```

### Step 6: Real-Time Updates

**To see real-time updates:**

1. Keep Supabase dashboard open in one tab
2. Open your HMIS app in another tab
3. Register a new patient in HMIS
4. Switch back to Supabase tab
5. Click the refresh button (or the table auto-refreshes)
6. **New patient row appears instantly!**

### Step 7: Edit Data Manually (Optional)

You can also edit data directly in Supabase:

1. Click on any row
2. Click "Edit row" button
3. Modify the JSON value
4. Click "Save"
5. **Switch to your HMIS app**
6. **Watch the UI update automatically!**

---

## 📋 Example Data Entries

### Patient Record
```json
Key: "patient:P2024-0001"
Value: {
  "id": "P2024-0001",
  "name": "Sarah Johnson",
  "firstName": "Sarah",
  "lastName": "Johnson",
  "age": 32,
  "gender": "Female",
  "phone": "+1 555 123 4567",
  "email": "sarah.j@email.com",
  "address": "456 Oak Ave, Springfield",
  "bloodGroup": "O+",
  "emergencyContact": "+1 555 987 6543",
  "status": "Active",
  "admissionStatus": "Outpatient",
  "lastVisit": "2024-11-22",
  "createdAt": "2024-11-22T14:30:00.000Z",
  "updatedAt": "2024-11-22T14:30:00.000Z"
}
```

### Doctor Record
```json
Key: "doctor:D0001"
Value: {
  "id": "D0001",
  "name": "Dr. Michael Chen",
  "specialization": "Cardiology",
  "phone": "+1 555 234 5678",
  "email": "dr.chen@hospital.com",
  "licenseNumber": "MD-12345",
  "status": "Active",
  "createdAt": "2024-11-22T10:00:00.000Z",
  "updatedAt": "2024-11-22T10:00:00.000Z"
}
```

### Appointment Record
```json
Key: "appointment:APT-000001"
Value: {
  "id": "APT-000001",
  "patientId": "P2024-0001",
  "patientName": "Sarah Johnson",
  "doctorId": "D0001",
  "doctorName": "Dr. Michael Chen",
  "date": "2024-11-25",
  "time": "10:00 AM",
  "department": "Cardiology",
  "status": "Scheduled",
  "notes": "Regular checkup",
  "createdAt": "2024-11-22T15:00:00.000Z",
  "updatedAt": "2024-11-22T15:00:00.000Z"
}
```

### Invoice Record
```json
Key: "invoice:INV-000001"
Value: {
  "id": "INV-000001",
  "patientId": "P2024-0001",
  "patientName": "Sarah Johnson",
  "amount": 250.00,
  "items": [
    { "description": "Consultation Fee", "price": 150.00 },
    { "description": "ECG Test", "price": 100.00 }
  ],
  "status": "Pending",
  "dueDate": "2024-12-01",
  "createdAt": "2024-11-22T16:00:00.000Z",
  "updatedAt": "2024-11-22T16:00:00.000Z"
}
```

---

## 🔍 Search & Query Examples

### Using Supabase SQL Editor

Navigate to: **SQL Editor** → **New Query**

#### Get all patients:
```sql
SELECT * FROM kv_store_7b5040f6 
WHERE key LIKE 'patient:%';
```

#### Get patient count:
```sql
SELECT COUNT(*) FROM kv_store_7b5040f6 
WHERE key LIKE 'patient:%';
```

#### Get specific patient:
```sql
SELECT * FROM kv_store_7b5040f6 
WHERE key = 'patient:P2024-0001';
```

#### Get all appointments for today:
```sql
SELECT * FROM kv_store_7b5040f6 
WHERE key LIKE 'appointment:%'
AND value->>'date' = '2024-11-22';
```

#### Get pending invoices:
```sql
SELECT * FROM kv_store_7b5040f6 
WHERE key LIKE 'invoice:%'
AND value->>'status' = 'Pending';
```

---

## 📊 Data Analytics Queries

### Count by category:
```sql
SELECT 
  CASE 
    WHEN key LIKE 'patient:%' THEN 'Patients'
    WHEN key LIKE 'doctor:%' THEN 'Doctors'
    WHEN key LIKE 'appointment:%' THEN 'Appointments'
    WHEN key LIKE 'invoice:%' THEN 'Invoices'
    ELSE 'Other'
  END as category,
  COUNT(*) as count
FROM kv_store_7b5040f6
GROUP BY category;
```

### Get recently created records (last 24 hours):
```sql
SELECT * FROM kv_store_7b5040f6
WHERE (value->>'createdAt')::timestamp > NOW() - INTERVAL '24 hours'
ORDER BY (value->>'createdAt')::timestamp DESC;
```

### Get admitted patients:
```sql
SELECT * FROM kv_store_7b5040f6
WHERE key LIKE 'patient:%'
AND value->>'admissionStatus' = 'Admitted';
```

---

## ⚡ Enable Real-Time

Make sure Real-Time is enabled for your table:

### Step 1: Go to Database → Replication
### Step 2: Find `kv_store_7b5040f6`
### Step 3: Enable "Realtime" toggle

✅ Now all changes will broadcast to connected clients instantly!

---

## 🔐 Row Level Security (RLS)

Currently, RLS is not enforced for demo purposes. For production:

### Enable RLS:
```sql
ALTER TABLE kv_store_7b5040f6 ENABLE ROW LEVEL SECURITY;
```

### Create policy (example):
```sql
-- Allow all operations for authenticated users
CREATE POLICY "Allow authenticated access" 
ON kv_store_7b5040f6
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
```

---

## 🎯 Quick Reference

| Action | Location | Steps |
|--------|----------|-------|
| View all data | Table Editor | Select `kv_store_7b5040f6` |
| View patients | Table Editor | Filter: `key LIKE 'patient:%'` |
| View doctors | Table Editor | Filter: `key LIKE 'doctor:%'` |
| Run queries | SQL Editor | New Query → Run SQL |
| Export data | Table Editor | Click "Download CSV" |
| Import data | Table Editor | Click "Import CSV" |
| Enable Realtime | Database → Replication | Toggle "Realtime" |

---

## 📸 What Success Looks Like

After registering 3 patients in your HMIS app, you should see in Supabase:

```
Table: kv_store_7b5040f6

Rows (3 of 3):
┌────────────────────┬─────────────────────────────────────────┐
│ key                │ value (preview)                         │
├────────────────────┼─────────────────────────────────────────┤
│ patient:P2024-0001 │ {"id":"P2024-0001","name":"John Smith"} │
│ patient:P2024-0002 │ {"id":"P2024-0002","name":"Jane Doe"}   │
│ patient:P2024-0003 │ {"id":"P2024-0003","name":"Bob Wilson"} │
└────────────────────┴─────────────────────────────────────────┘
```

Click any row to see full JSON with all fields!

---

## 🚀 You're All Set!

Your Supabase database is now the **single source of truth** for your HMIS.

**Every action in your HMIS app:**
- ✅ Saves data to Supabase
- ✅ Loads data from Supabase
- ✅ Updates in real-time
- ✅ Visible in the dashboard
- ✅ Queryable via SQL

**Happy managing! 🏥✨**
