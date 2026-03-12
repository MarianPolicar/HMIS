# Nurse Dashboard Testing Guide

## Quick Test: Medication Administration with Pharmacy Integration

### Prerequisites
Ensure you have:
- Admin account access
- Nurse account access
- At least one patient in the system

---

## Test Scenario: Complete Medication Administration Flow

### Step 1: Setup (As Admin)
1. Login as **Admin**
2. Navigate to **Pharmacy Management**
3. Click **"Add Medicine"**
4. Fill in the form:
   ```
   Name: Aspirin
   Category: Analgesic
   Stock: 100
   Min Stock: 50
   Price: ₱15.00
   Manufacturer: PharmaCorp
   Expiry Date: 2025-12-31
   Batch Number: ASP2024-001
   ```
5. Click **"Add Medicine"**
6. Verify medicine appears in the pharmacy table with:
   - Status: "In Stock" (green badge)
   - Stock: 100 units

---

### Step 2: Administer Medication (As Nurse)
1. **Logout** from Admin account
2. Login as **Nurse**
3. Navigate to **Dashboard** (Overview)
   - Verify you see real-time statistics:
     - Total Patients count
     - Admitted Patients count
     - Today's Medications
     - Pending Notes
   - Verify quick action buttons are visible

4. Click **"Give Medication"** button (or navigate to Medication Admin)

5. Click **"Record Administration"** button

6. Fill in the medication form:
   ```
   Patient: Select any patient from dropdown
   Medicine: Select "Aspirin" from dropdown
   - Should show: "Stock: 100" in green
   - Medicine info card should appear showing details
   
   Dosage: 500mg
   Quantity: 2
   Route: Oral
   Frequency: BID (Twice daily)
   Scheduled Time: 08:00
   Notes: For headache relief
   ```

7. Click **"Record Administration"**

8. **Expected Results**:
   - ✅ Success toast: "Medication administered! Stock decreased by 2. New stock: 98"
   - ✅ Dialog closes
   - ✅ New record appears in table with:
     - Patient name
     - Medication: Aspirin
     - Dosage: 500mg
     - Quantity: 2
     - Route: Oral
     - Current date/time
     - Status: Administered (badge)

---

### Step 3: Verify Stock Decrease (As Admin)
1. **Keep nurse tab open** (don't close)
2. Open **new browser tab** (or use different browser)
3. Login as **Admin**
4. Navigate to **Pharmacy Management**
5. Find "Aspirin" in the table

6. **Expected Results**:
   - ✅ Stock: 98 (decreased from 100)
   - ✅ Status: Still "In Stock" (green)
   - ✅ Update happened automatically (real-time)

---

### Step 4: Test Low Stock Alert
1. As **Nurse**, record medication again:
   - Same medicine: Aspirin
   - Quantity: 48
   - Click "Record Administration"

2. **Expected Results**:
   - ✅ Success message
   - ✅ Stock decreased to 50 (98 - 48)

3. Switch to **Admin tab**
4. **Expected Results** (should update automatically):
   - ✅ Stock: 50
   - ✅ Status: Changed to "Low Stock" (yellow/orange badge)
   - ✅ Appears in "Low Stock Alerts" if Admin dashboard has that widget

---

### Step 5: Test Critical Stock
1. As **Nurse**, record medication again:
   - Medicine: Aspirin
   - Quantity: 25
   - Click "Record Administration"

2. **Expected Results**:
   - ✅ Success message
   - ✅ Stock decreased to 25 (50 - 25)

3. Switch to **Admin tab**
4. **Expected Results**:
   - ✅ Stock: 25
   - ✅ Status: Changed to "Critical" (red badge)

---

### Step 6: Test Insufficient Stock
1. As **Nurse**, try to record medication:
   - Medicine: Aspirin
   - Quantity: 30 (more than available 25)
   - Click "Record Administration"

2. **Expected Results**:
   - ❌ Error toast: "Insufficient stock. Available: 25, Requested: 30"
   - ❌ Dialog stays open
   - ❌ No record created
   - ❌ Stock unchanged

---

### Step 7: Test Out of Stock
1. As **Nurse**, record medication:
   - Medicine: Aspirin
   - Quantity: 25 (exactly what's available)
   - Click "Record Administration"

2. **Expected Results**:
   - ✅ Success message
   - ✅ Stock: 0

3. Click **"Record Administration"** to add new medication

4. Open medicine dropdown

5. **Expected Results**:
   - ✅ "Aspirin" appears in dropdown but is **disabled/grayed out**
   - ✅ Shows "Stock: 0" in red
   - ✅ Cannot select it

6. Switch to **Admin tab**
7. **Expected Results**:
   - ✅ Stock: 0
   - ✅ Status: "Out of Stock" (red badge)

---

## Test Real-Time Dashboard Updates

### Setup
1. Open **two browser windows side by side**:
   - Left: Admin Dashboard
   - Right: Nurse Dashboard

### Test Sequence
1. In **Nurse** window:
   - Navigate to "Medication Admin"
   - Record a medication administration

2. Watch **Admin** window:
   - ✅ Pharmacy stock should update automatically
   - ✅ No page refresh needed
   - ✅ Stock count changes in real-time

3. In **Admin** window:
   - Navigate to "Pharmacy Management"
   - Add a new medicine

4. Watch **Nurse** window:
   - Navigate to "Medication Admin"
   - Click "Record Administration"
   - Open medicine dropdown
   - ✅ New medicine should appear in dropdown
   - ✅ No page refresh needed

---

## Test Nurse Dashboard Overview

### Real-Time Statistics Test
1. Login as **Nurse**
2. View **Dashboard** (Overview page)
3. Note the statistics:
   - Total Patients: X
   - Today's Medications: Y
   - Today's Vitals: Z

4. Click **"Give Medication"** quick action button
5. Record a medication

6. Click **"Dashboard"** to return to overview

7. **Expected Results**:
   - ✅ "Today's Medications" increased by 1
   - ✅ Recent Activities shows the new medication
   - ✅ Statistics updated automatically

---

## Test Quick Action Buttons

### From Dashboard Overview, test each button:

1. **"Record Vitals"** button
   - ✅ Should navigate to Vitals Monitoring page

2. **"Give Medication"** button
   - ✅ Should navigate to Medication Admin page

3. **"Add Note"** button
   - ✅ Should navigate to Nursing Notes page

4. **"View Patients"** button
   - ✅ Should navigate to Patient Care page

---

## Test All Nurse Modules for Real Data

### 1. Patient Care
- ✅ Shows all patients from database
- ✅ Real-time updates when patients added/modified
- ✅ Search functionality works
- ✅ View patient details works

### 2. Vitals Monitoring
- ✅ Shows all vital records from database
- ✅ Can add new vital signs
- ✅ Patient dropdown shows real patients
- ✅ Real-time updates

### 3. Medication Admin
- ✅ Shows all medication records
- ✅ Medicine dropdown loads from pharmacy
- ✅ Stock decreases when administering
- ✅ Real-time updates
- ✅ Validation works (can't exceed stock)

### 4. Nursing Notes
- ✅ Shows all notes from database
- ✅ Can add new notes
- ✅ Patient dropdown shows real patients
- ✅ Real-time updates

### 5. Shift Schedule
- ✅ Shows real shift data
- ✅ Real-time updates

---

## Common Issues & Solutions

### Issue: Medicine doesn't appear in dropdown
**Solution**: 
- Check if Admin has added medicines in Pharmacy Management
- Refresh the page
- Check browser console for errors

### Issue: Stock not decreasing
**Solution**:
- Check browser console for API errors
- Verify backend server is running
- Check Supabase connection

### Issue: "Insufficient stock" error
**Solution**:
- This is correct behavior when trying to administer more than available
- Check current stock in Pharmacy Management
- Reduce quantity or ask Admin to add more stock

### Issue: Real-time updates not working
**Solution**:
- Check Supabase Realtime is enabled
- Refresh both Admin and Nurse pages
- Check browser console for subscription errors

---

## Success Criteria Checklist

After testing, verify all items are checked:

### Nurse Dashboard
- [ ] All statistics show real numbers (not fake data)
- [ ] Recent activities update in real-time
- [ ] Quick action buttons navigate correctly
- [ ] Shift information displays correctly
- [ ] Dark mode works properly

### Medication Administration
- [ ] Medicine dropdown loads from pharmacy
- [ ] Stock levels display correctly
- [ ] Out-of-stock medicines are disabled
- [ ] Quantity field works
- [ ] Stock decreases after administration
- [ ] Error shows for insufficient stock
- [ ] Success message shows new stock level
- [ ] Table shows all records with quantity

### Real-Time Sync
- [ ] Admin pharmacy updates when nurse administers
- [ ] Nurse sees new medicines when Admin adds them
- [ ] No page refresh needed for updates
- [ ] Multiple browser tabs stay in sync

### All Nurse Modules
- [ ] Patient Care loads real data
- [ ] Vitals Monitoring loads real data
- [ ] Medication Admin loads real data
- [ ] Nursing Notes loads real data
- [ ] Shift Schedule loads real data

---

## Test Data Recommendations

For comprehensive testing, create:
- **Patients**: At least 5 patients (mix of admitted and non-admitted)
- **Medicines**: At least 10 different medicines with varying stock levels
- **Vital Signs**: Record vitals for at least 3 patients
- **Nursing Notes**: Create notes for at least 3 patients
- **Medications**: Administer at least 5 different medications

This ensures all real-time features and UI components are properly tested!

---

## Performance Testing

### Load Test
1. Create 50+ medication records
2. Verify table loads quickly
3. Search functionality remains fast
4. Real-time updates don't slow down

### Stress Test
1. Open 5 browser tabs
2. Administer medications simultaneously
3. Verify all updates propagate correctly
4. Check for race conditions

---

## Reporting Issues

If you find any bugs, please note:
1. What you were trying to do
2. What you expected to happen
3. What actually happened
4. Steps to reproduce
5. Browser console errors (if any)
6. Screenshots (if helpful)

Happy testing! 🎉
