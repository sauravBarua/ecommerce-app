# Invoice PDF Generator Component

A reusable React component for generating professional PDF invoices from order data.

## Features

- ✅ **Professional PDF Generation** via browser's print-to-PDF functionality
- ✅ **Customizable Branding** (company name, colors, contact info)
- ✅ **Responsive Design** with print-optimized styles
- ✅ **TypeScript Support** with full type definitions
- ✅ **Error Handling** with user-friendly notifications
- ✅ **Cross-browser Compatible** using standard web APIs

## Usage

### Using the Hook (Recommended)

```tsx
import { useInvoicePDFGenerator } from "@/components/features/PDFGenerator";

const MyComponent = () => {
  // Initialize with custom branding
  const { generatePDF } = useInvoicePDFGenerator({
    companyName: "Your Company Name",
    companyEmail: "support@yourcompany.com",
    companyPhone: "+1 (555) 123-4567",
    brandColor: "#72AEC8",
  });

  const handleDownload = (order) => {
    generatePDF(order);
  };

  return (
    <button onClick={() => handleDownload(orderData)}>Download Invoice</button>
  );
};
```

### Using the Class Directly

```tsx
import { InvoicePDFGenerator } from "@/components/features/PDFGenerator";

const pdfGenerator = new InvoicePDFGenerator({
  companyName: "Your Company Name",
  brandColor: "#FF5722",
});

// Generate PDF
await pdfGenerator.generatePDF(orderData);
```

## Configuration Options

```tsx
interface InvoicePDFGeneratorProps {
  companyName?: string; // Default: "Paris E-Commerce"
  companyEmail?: string; // Default: "support@parisecommerce.com"
  companyPhone?: string; // Default: "+1 (555) 123-4567"
  brandColor?: string; // Default: "#72AEC8"
}
```

## Order Data Structure

```tsx
interface InvoiceOrder {
  id: string;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PAID" | "UNPAID" | "FAILED" | "REFUNDED";
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  orderItems: InvoiceOrderItem[];
  customer?: {
    id: string;
    name: string;
    Address?: any;
  };
  payment?: {
    id: string;
    amount: number;
    status: string;
    transactionId: string;
  };
}
```

## How It Works

1. **Click Download**: User clicks the download button
2. **Generate HTML**: Component creates professionally styled HTML invoice
3. **Open Print Window**: New browser window opens with the invoice
4. **Print Dialog**: Browser's native print dialog appears
5. **Save as PDF**: User selects "Save as PDF" from destination options
6. **Download**: Professional PDF invoice is saved to user's device

## Styling

The component generates invoices with:

- Professional header with company branding
- Organized invoice details and customer information
- Itemized product table with quantities and prices
- Clear total calculations
- Company contact information footer
- Print-optimized CSS for clean PDF output

## Browser Compatibility

Works in all modern browsers that support:

- `window.open()`
- `window.print()`
- CSS Grid and Flexbox
- Print media queries

## Error Handling

The component includes comprehensive error handling:

- Popup blocker detection
- Print dialog cancellation
- Network/rendering errors
- User-friendly toast notifications

## Examples

### Basic Usage

```tsx
const { generatePDF } = useInvoicePDFGenerator();
generatePDF(orderData);
```

### Custom Branding

```tsx
const { generatePDF } = useInvoicePDFGenerator({
  companyName: "Acme Corp",
  brandColor: "#FF6B35",
  companyEmail: "billing@acme.com",
});
```

### With Error Handling

```tsx
const handleDownload = async (order) => {
  try {
    await generatePDF(order);
    // Success toast is handled automatically
  } catch (error) {
    console.error("Failed to generate invoice:", error);
    // Error toast is handled automatically
  }
};
```

## Dependencies

- `sonner` - For toast notifications
- React 18+ - For hooks and modern features
- TypeScript - For type safety (optional but recommended)
