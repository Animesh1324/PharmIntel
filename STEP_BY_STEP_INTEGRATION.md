# Step-by-Step Integration Guide

## PDF Export & Barcode Scanner

**Current Status:** ✅ Code files created, ⏳ Packages need installation

---

## STEP 1: Install Required Packages ⚠️ DO THIS FIRST

Open your terminal and run:

```bash
cd C:\Users\mishr\PharmaIntel
npm install jspdf html2canvas html5-qrcode
```

**Verify installation:**

```bash
npm list | findstr "jspdf html2canvas html5-qrcode"
```

You should see:

```
├── html2canvas@1.4.1
├── html5-qrcode@2.3.8
└── jspdf@2.5.2
```

---

## STEP 2: Export PDF Component from Index

**File:** `src/features/prescription/index.js`

**Current content:**

```javascript
export { default as PrescriptionUploadScreen } from './PrescriptionUploadScreen.jsx';
export { default as PrescriptionCamera } from './PrescriptionCamera.jsx';
export { default as PrescriptionFilePicker } from './PrescriptionFilePicker.jsx';
export { default as PrescriptionPreview } from './PrescriptionPreview.jsx';
export { default as PrescriptionAnalysis } from './PrescriptionAnalysis.jsx';
export { default as PrescribedMedicinesList } from './PrescribedMedicinesList.jsx';
export { default as PrescriptionHistory } from './PrescriptionHistory.jsx';
```

**Add this line:**

```javascript
export { default as PrescriptionPDFExport } from './PrescriptionPDFExport.jsx';
```

**Full updated content:**

```javascript
export { default as PrescriptionUploadScreen } from './PrescriptionUploadScreen.jsx';
export { default as PrescriptionCamera } from './PrescriptionCamera.jsx';
export { default as PrescriptionFilePicker } from './PrescriptionFilePicker.jsx';
export { default as PrescriptionPreview } from './PrescriptionPreview.jsx';
export { default as PrescriptionAnalysis } from './PrescriptionAnalysis.jsx';
export { default as PrescribedMedicinesList } from './PrescribedMedicinesList.jsx';
export { default as PrescriptionHistory } from './PrescriptionHistory.jsx';
export { default as PrescriptionPDFExport } from './PrescriptionPDFExport.jsx';  // ← ADD THIS
```

---

## STEP 3: Add PDF Export to Prescription History

**File:** `src/features/prescription/PrescriptionHistory.jsx`

**Find this section** (around line 13-34):

```javascript
{history.map((record) => (
  <div
    key={record.id}
    style={{
      display: 'grid',
      gap: 8,
      padding: 16,
      borderRadius: 20,
      background: 'rgba(255,255,255,0.7)',
      border: '1px solid rgba(120,158,196,0.18)',
    }}
  >
    <strong style={{ color: colorSystem.light.textPrimary }}>
      {formatDate(record.uploadedAt)} | {(record.mappedMedicines || []).length} medicines
    </strong>
    <span style={metaStyle}>
      Risk: {summarizeRiskLevel(record.analysis?.riskPrediction?.riskScore || 0)} | Source: {record.sourceType}
    </span>
    <span style={metaStyle}>
      {(record.mappedMedicines || []).map((medicine) => medicine.displayName).join(', ')}
    </span>
  </div>
))}
```

**Replace with:**

```javascript
{history.map((record) => (
  <div
    key={record.id}
    style={{
      display: 'grid',
      gap: 8,
      padding: 16,
      borderRadius: 20,
      background: 'rgba(255,255,255,0.7)',
      border: '1px solid rgba(120,158,196,0.18)',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <strong style={{ color: colorSystem.light.textPrimary }}>
        {formatDate(record.uploadedAt)} | {(record.mappedMedicines || []).length} medicines
      </strong>
      {/* PDF Export Button */}
      <PrescriptionPDFExport
        prescription={{
          id: record.id,
          patientName: 'Patient', // Update with actual patient name if available
          createdAt: record.uploadedAt,
          medicines: (record.mappedMedicines || []).map(med => ({
            medicineName: med.displayName,
            dosage: med.dosage || 'As prescribed',
            frequency: med.frequency || 'As directed',
            duration: med.duration || 'As directed',
            instructions: med.instructions
          })),
          notes: record.analysis?.summary
        }}
        variant="icon"
      />
    </div>
    <span style={metaStyle}>
      Risk: {summarizeRiskLevel(record.analysis?.riskPrediction?.riskScore || 0)} | Source: {record.sourceType}
    </span>
    <span style={metaStyle}>
      {(record.mappedMedicines || []).map((medicine) => medicine.displayName).join(', ')}
    </span>
  </div>
))}
```

**Add import at top:**

```javascript
import PrescriptionPDFExport from './PrescriptionPDFExport';
```

---

## STEP 4: Test PDF Export

1. **Start your app:**

   ```bash
   npm run dev
   ```

2. **Navigate to prescription history page**

3. **Click the download icon** next to any prescription

4. **Verify:**
   - ✅ PDF downloads
   - ✅ Contains prescription details
   - ✅ Professional formatting
   - ✅ No console errors

---

## STEP 5: Add Barcode Scanner to Medicine Search

**Find your medicine search page** (likely in `src/features/medicine-search/` or similar)

**Add these imports:**

```javascript
import { useState } from 'react';
import BarcodeScannerModal from '../productScanner/BarcodeScannerModal';
```

**Add state:**

```javascript
const [scannerOpen, setScannerOpen] = useState(false);
```

**Add scan handler:**

```javascript
const handleBarcodeScanned = (result) => {
  console.log('Scanned barcode:', result.code);
  // Search for medicine using the barcode
  // This depends on your existing search logic
  // Example:
  // searchMedicine({ query: result.code });
  // or
  // setSearchQuery(result.code);
  setScannerOpen(false);
};
```

**Add scanner button to UI:**

```javascript
<button
  onClick={() => setScannerOpen(true)}
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  }}
>
  📷 Scan Barcode
</button>
```

**Add scanner modal:**

```javascript
<BarcodeScannerModal
  isOpen={scannerOpen}
  onClose={() => setScannerOpen(false)}
  onScanSuccess={handleBarcodeScanned}
  title="Scan Medicine Barcode"
/>
```

---

## STEP 6: Test Barcode Scanner

1. **Start your app** (if not already running)

2. **Navigate to medicine search page**

3. **Click "Scan Barcode" button**

4. **Grant camera permissions** when prompted

5. **Test scanning:**
   - Point camera at a barcode
   - Wait for automatic detection
   - Verify scan result appears

6. **Test file upload:**
   - Switch to "Upload Image" mode
   - Upload a barcode image
   - Verify detection works

---

## STEP 7: Verify Everything Works

**Checklist:**

- [ ] npm packages installed successfully
- [ ] No import errors in console
- [ ] PDF export button appears in prescription history
- [ ] PDF downloads when clicked
- [ ] PDF contains correct data
- [ ] Barcode scanner modal opens
- [ ] Camera permission granted
- [ ] Barcode scans successfully
- [ ] File upload works
- [ ] No console errors

---

## TROUBLESHOOTING

### Problem: Import errors after adding PrescriptionPDFExport

**Error:** `Cannot find module 'jspdf'`

**Solution:** Run Step 1 again to install packages

---

### Problem: Camera not starting

**Solutions:**

1. Ensure you're on HTTPS (localhost is OK)
2. Grant camera permissions in browser
3. Check if another app is using the camera
4. Try a different browser (Chrome recommended)

---

### Problem: PDF is blank

**Solutions:**

1. Check prescription data structure matches expected format
2. Verify all required fields are present (id, patientName, medicines)
3. Check browser console for errors

---

## WHAT TO SHARE WITH ME AFTER EACH STEP

After **Step 1** (npm install):

```
Share the output of: npm list jspdf html2canvas html5-qrcode
```

After **Step 2-3** (Integration):

```
Tell me: "Files updated" or share any errors
```

After **Step 4** (PDF Test):

```
Tell me: "PDF works!" or share screenshot/error
```

After **Step 5-6** (Scanner):

```
Tell me: "Scanner works!" or share any issues
```

---

## NEXT STEPS AFTER THIS

Once PDF and Scanner are working:

1. ✅ **Medication Reminders** (Feature #3)
2. ✅ **Backend API** (Feature #4)

---

**START WITH STEP 1 NOW!**

Run this in your terminal:

```bash
cd C:\Users\mishr\PharmaIntel
npm install jspdf html2canvas html5-qrcode
```

Then tell me the result and we'll continue to Step 2! 🚀
