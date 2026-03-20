# Phase 2 Implementation Guide

## PDF Export & Barcode Scanner Features

### ✅ Files Created

#### 1. PDF Export Feature

- **src/features/services/pdfService.ts** - PDF generation service with multiple export methods
- **src/features/prescription/PrescriptionPDFExport.jsx** - React component for prescription PDF export

#### 2. Barcode Scanner Feature

- **src/features/services/barcodeService.ts** - Barcode/QR code scanning service
- **src/features/productScanner/BarcodeScannerModal.jsx** - Scanner modal component

---

## 🚀 Installation Steps

### Step 1: Install Dependencies

Due to PowerShell limitations on your system, please run these commands manually:

```bash
# Navigate to project directory
cd C:\Users\mishr\PharmaIntel

# Install PDF libraries
npm install jspdf html2canvas

# Install barcode scanner
npm install html5-qrcode

# Install TypeScript types for jsPDF (if using TypeScript)
npm install --save-dev @types/jspdf
```

### Step 2: Verify Installation

```bash
npm list jspdf html2canvas html5-qrcode
```

You should see:

- <jspdf@2.x.x>
- <html2canvas@1.x.x>
- <html5-qrcode@2.x.x>

---

## 📋 Integration Guide

### PDF Export Integration

#### Option A: Add to Prescription Details Page

Find your prescription details component (likely in `src/features/prescription/`) and import:

```jsx
import PrescriptionPDFExport from './PrescriptionPDFExport';

// Inside your component:
<PrescriptionPDFExport 
  prescription={{
    id: prescription.id,
    patientName: prescription.patientName,
    patientAge: prescription.patientAge,
    createdAt: prescription.createdAt,
    medicines: prescription.medicines,
    doctorName: prescription.doctorName,
    notes: prescription.notes
  }}
  variant="button" // or "icon"
/>
```

#### Option B: Add to Prescription List (Icon Button)

```jsx
import PrescriptionPDFExport from './prescription/PrescriptionPDFExport';

// In your prescription list item:
<div className="flex items-center gap-2">
  <button onClick={() => viewPrescription(item)}>View</button>
  <PrescriptionPDFExport 
    prescription={item} 
    variant="icon" 
  />
</div>
```

#### Option C: Add to Medicine Comparison Page

```jsx
import { PDFService } from '../services/pdfService';

const handleExportComparison = () => {
  PDFService.generateComparisonPDF(selectedMedicines);
};

<button onClick={handleExportComparison}>
  Export Comparison as PDF
</button>
```

---

### Barcode Scanner Integration

#### Option A: Add to Medicine Search Page

Find `src/features/medicine-search/` or similar and add:

```jsx
import BarcodeScannerModal from '../productScanner/BarcodeScannerModal';
import { Scan } from 'lucide-react';

const [scannerOpen, setScannerOpen] = useState(false);

const handleScanSuccess = (result) => {
  console.log('Scanned:', result.code);
  // Search for medicine using the barcode
  searchMedicineByBarcode(result.code);
  setScannerOpen(false);
};

// In your component JSX:
<button 
  onClick={() => setScannerOpen(true)}
  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg"
>
  <Scan className="h-5 w-5" />
  Scan Barcode
</button>

<BarcodeScannerModal
  isOpen={scannerOpen}
  onClose={() => setScannerOpen(false)}
  onScanSuccess={handleScanSuccess}
/>
```

#### Option B: Add Barcode Lookup to Database

Update your medicine lookup service to handle barcodes:

```typescript
// In your medicine service file
export async function searchMedicineByBarcode(barcode: string) {
  // Option 1: If you have barcode field in database
  const medicine = await db.medicines.findOne({ barcode });
  
  // Option 2: If barcode matches medicine ID
  const medicine = await db.medicines.findById(barcode);
  
  // Option 3: Search by name if barcode contains name
  const medicine = await db.medicines.search({ name: barcode });
  
  return medicine;
}
```

---

## 🎨 UI/UX Enhancements

### Add Quick Actions to Home Screen

```jsx
// In src/features/home/HomeScreen.jsx
import { FileText, Scan } from 'lucide-react';

const quickActions = [
  {
    icon: <FileText />,
    title: 'Export Prescription',
    description: 'Download prescription as PDF',
    action: () => navigate('/prescriptions')
  },
  {
    icon: <Scan />,
    title: 'Scan Medicine',
    description: 'Scan barcode to find medicine',
    action: () => setScannerOpen(true)
  }
];
```

### Add to Navigation Menu

```jsx
// In your navigation component
<NavLink to="/scan" icon={<Scan />}>
  Scan Medicine
</NavLink>
```

---

## 🧪 Testing

### Test PDF Export

1. Navigate to a prescription details page
2. Click "Download PDF" button
3. Verify PDF downloads with:
   - Correct patient information
   - All medicines listed
   - Professional formatting
   - Proper page breaks for long prescriptions

### Test Barcode Scanner

1. Click "Scan Barcode" button
2. **Camera Test:**
   - Grant camera permissions when prompted
   - Point camera at a barcode
   - Verify automatic detection
   - Check scan result displays

3. **File Upload Test:**
   - Switch to "Upload Image" mode
   - Upload a barcode image
   - Verify detection works

4. **Mobile Test:**
   - Test on mobile device
   - Verify camera selector shows front/back cameras
   - Test both cameras
   - Verify responsive layout

---

## 📱 Mobile Optimization

### Add Camera Permission Handling

```jsx
// In your app's permission handler
const requestCameraPermission = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach(track => track.stop());
    return true;
  } catch (error) {
    console.error('Camera permission denied:', error);
    alert('Camera access is required for barcode scanning');
    return false;
  }
};
```

### Add to PWA Install Prompt

```jsx
// When user installs PWA, highlight camera feature
const features = [
  'Scan medicine barcodes with camera',
  'Export prescriptions as PDF',
  'Works offline'
];
```

---

## 🔧 Customization Options

### PDF Export Customization

#### Change PDF Colors

Edit `src/features/services/pdfService.ts`:

```typescript
// Line ~80: Header color
pdf.setFillColor(102, 126, 234); // Change to your brand color

// Line ~155: Table header color
pdf.setFillColor(102, 126, 234); // Change to match
```

#### Add Logo to PDF

```typescript
// In generatePrescriptionPDF(), after header:
const logoData = 'data:image/png;base64,YOUR_BASE64_LOGO';
pdf.addImage(logoData, 'PNG', 10, 5, 30, 30);
```

#### Add Custom Footer

```typescript
// Modify footer section (line ~270):
pdf.text('Your Pharmacy Name', pageWidth / 2, footerY, { align: 'center' });
pdf.text('Phone: +91-XXXXXXXXXX', pageWidth / 2, footerY + 4, { align: 'center' });
```

### Scanner Customization

#### Change Scan Box Size

Edit `src/features/productScanner/BarcodeScannerModal.jsx`:

```jsx
// Line ~50: Adjust qrbox size
qrbox: { width: 300, height: 300 } // Larger scan area
```

#### Adjust Scan Speed

```jsx
// Line ~49: Increase FPS for faster scanning
fps: 20, // Higher = faster but more CPU usage
```

---

## 🐛 Troubleshooting

### PDF Export Issues

**Problem:** PDF downloads but is blank

- **Solution:** Check if prescription data is properly formatted
- Verify all required fields are present

**Problem:** PDF cuts off content

- **Solution:** The service auto-handles pagination
- Check console for errors

**Problem:** Images not appearing in PDF

- **Solution:** Ensure images use data URLs or are CORS-enabled

### Scanner Issues

**Problem:** Camera not starting

- **Solution:**
  1. Check browser permissions
  2. Ensure HTTPS (camera requires secure context)
  3. Try different browser

**Problem:** Barcode not detecting

- **Solution:**
  1. Ensure good lighting
  2. Hold steady for 2-3 seconds
  3. Try adjusting distance
  4. Check barcode is clean/clear

**Problem:** Wrong camera on mobile

- **Solution:** Use camera selector dropdown to switch

---

## 📊 Feature Status

### ✅ Completed

- [x] PDF export service with 3 export types (prescription, comparison, analytics)
- [x] Prescription PDF component with icon & button variants
- [x] Barcode scanner service with camera & file upload
- [x] Scanner modal with camera selection
- [x] Professional PDF formatting with branding
- [x] Multi-page PDF support
- [x] Responsive scanner UI
- [x] Error handling & user feedback

### 🔄 Next Steps

1. Install npm dependencies (manual due to PowerShell issue)
2. Integrate PDF export into prescription pages
3. Integrate barcode scanner into medicine search
4. Test on mobile devices
5. Add barcode-to-medicine lookup logic
6. Customize branding (colors, logo)

### 🚀 Future Enhancements

- [ ] Batch PDF export (multiple prescriptions)
- [ ] Email PDF functionality
- [ ] Print preview before download
- [ ] Barcode generation for medicines
- [ ] Scan history tracking
- [ ] QR code for prescription sharing
- [ ] OCR for medicine name extraction from images
- [ ] Multilingual PDF support

---

## 🎯 Integration Example: Complete Flow

Here's a complete example showing both features working together:

```jsx
// MedicineSearchPage.jsx
import React, { useState } from 'react';
import { Scan, FileText } from 'lucide-react';
import BarcodeScannerModal from '../productScanner/BarcodeScannerModal';
import PrescriptionPDFExport from '../prescription/PrescriptionPDFExport';
import { searchMedicine } from '../services/medicineService';

const MedicineSearchPage = () => {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const handleBarcodeScanned = async (result) => {
    console.log('Barcode scanned:', result.code);
    
    // Search for medicine
    const medicine = await searchMedicine({ barcode: result.code });
    
    if (medicine) {
      setSearchResults([medicine]);
      setScannerOpen(false);
    } else {
      alert('Medicine not found with barcode: ' + result.code);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Medicine Search</h1>
        
        <div className="flex gap-3">
          {/* Barcode Scanner */}
          <button
            onClick={() => setScannerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Scan className="h-5 w-5" />
            Scan Barcode
          </button>

          {/* PDF Export (if prescription selected) */}
          {selectedPrescription && (
            <PrescriptionPDFExport 
              prescription={selectedPrescription}
              variant="icon"
            />
          )}
        </div>
      </div>

      {/* Search Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {searchResults.map(medicine => (
          <MedicineCard key={medicine.id} medicine={medicine} />
        ))}
      </div>

      {/* Scanner Modal */}
      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleBarcodeScanned}
        title="Scan Medicine Barcode"
      />
    </div>
  );
};

export default MedicineSearchPage;
```

---

## 📞 Support

If you encounter any issues:

1. Check browser console for errors
2. Verify all dependencies are installed
3. Ensure you're using HTTPS (required for camera)
4. Test on different browsers/devices
5. Review the troubleshooting section above

---

**Ready to implement!** Start with installing the dependencies, then integrate one feature at a time.
