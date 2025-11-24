"use client";

import { toast } from "sonner";

// Type definitions for the invoice data
export type InvoiceOrderItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    name?: string;
    productImages: string | string[];
    price: number;
  };
};

export type InvoiceOrder = {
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
};

export interface InvoicePDFGeneratorProps {
  companyName?: string;
  companyEmail?: string;
  companyPhone?: string;
  brandColor?: string;
}

export class InvoicePDFGenerator {
  private companyName: string;
  private companyEmail: string;
  private companyPhone: string;
  private brandColor: string;

  constructor(config: InvoicePDFGeneratorProps = {}) {
    this.companyName = config.companyName || "Paris E-Commerce";
    this.companyEmail = config.companyEmail || "support@parisecommerce.com";
    this.companyPhone = config.companyPhone || "+1 (555) 123-4567";
    this.brandColor = config.brandColor || "#72AEC8";
  }

  // Helper function to get product name
  private getProductName = (product: InvoiceOrderItem["product"]): string => {
    return product.name || product.title || "Product Name";
  };

  // Helper function to format address
  private formatAddress = (address: any): string => {
    if (!address) return "N/A";

    // If it's a string, try to parse it as JSON
    let addressObj = address;
    if (typeof address === "string") {
      try {
        addressObj = JSON.parse(address);
      } catch {
        return address; // Return as-is if not valid JSON
      }
    }

    // If it's an object, format it nicely
    if (typeof addressObj === "object" && addressObj !== null) {
      const parts = [];

      // Add street if exists
      if (addressObj.street) parts.push(addressObj.street);

      // Add city, state, postal code
      const cityStateZip = [];
      if (addressObj.city) cityStateZip.push(addressObj.city);
      if (addressObj.state) cityStateZip.push(addressObj.state);
      if (addressObj.postalCode) cityStateZip.push(addressObj.postalCode);

      if (cityStateZip.length > 0) {
        parts.push(cityStateZip.join(", "));
      }

      // Add country
      if (addressObj.country) parts.push(addressObj.country);

      return parts.join("<br>");
    }

    return String(address);
  };

  // Generate and download PDF invoice
  public generatePDF = async (order: InvoiceOrder): Promise<void> => {
    try {
      // Create a new window for printing
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        toast.error("Please allow popups to download the invoice");
        return;
      }

      // Create HTML content for PDF
      const htmlContent = this.generateInvoiceHTML(order);

      // Write content to the new window
      printWindow.document.write(htmlContent);
      printWindow.document.close();

      // Wait for content to load, then trigger print dialog
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          // Close the window after printing (user can cancel)
          setTimeout(() => {
            printWindow.close();
          }, 1000);
        }, 500);
      };

      toast.success(
        "PDF print dialog opened! Choose 'Save as PDF' to download."
      );
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF invoice. Please try again.");
    }
  };

  // Generate HTML content for the invoice
  private generateInvoiceHTML = (order: InvoiceOrder): string => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice #${order.id.slice(-8)}</title>
        <meta charset="UTF-8">
        <style>
          ${this.getInvoiceStyles()}
        </style>
      </head>
      <body>
        <div class="invoice-container">
          ${this.generateInvoiceHeader()}
          ${this.generateInvoiceDetails(order)}
          ${this.generateItemsTable(order)}
          ${this.generateTotalSection(order)}
          ${this.generateInvoiceFooter()}
        </div>
      </body>
      </html>
    `;
  };

  // Generate CSS styles for the invoice
  private getInvoiceStyles = (): string => {
    return `
      @media all {
        body { 
          font-family: Arial, sans-serif; 
          margin: 0; 
          padding: 20px; 
          color: #333; 
          line-height: 1.4;
        }
        .invoice-container { max-width: 800px; margin: 0 auto; }
        .header { 
          text-align: center; 
          border-bottom: 3px solid ${this.brandColor}; 
          padding-bottom: 20px; 
          margin-bottom: 30px; 
        }
        .company-name { 
          font-size: 28px; 
          font-weight: bold; 
          color: ${this.brandColor}; 
          margin-bottom: 5px; 
        }
        .invoice-title { font-size: 24px; margin-top: 10px; font-weight: bold; }
        .invoice-details { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 30px; 
          margin-bottom: 30px; 
        }
        .section-title { 
          font-weight: bold; 
          font-size: 16px; 
          margin-bottom: 15px; 
          color: ${this.brandColor}; 
          border-bottom: 1px solid ${this.brandColor};
          padding-bottom: 5px;
        }
        .info-row { margin-bottom: 8px; }
        .info-label { font-weight: bold; display: inline-block; width: 120px; }
        .items-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 30px 0; 
          border: 2px solid ${this.brandColor};
        }
        .items-table th { 
          background-color: ${this.brandColor}; 
          color: white; 
          padding: 12px; 
          text-align: left; 
          font-weight: bold; 
        }
        .items-table td { 
          border: 1px solid #ddd; 
          padding: 12px; 
          text-align: left; 
        }
        .items-table tr:nth-child(even) { background-color: #f9f9f9; }
        .total-section { 
          margin-top: 30px; 
          text-align: right; 
          border-top: 2px solid ${this.brandColor};
          padding-top: 20px;
        }
        .total-row { 
          display: flex; 
          justify-content: flex-end; 
          margin-bottom: 8px; 
        }
        .total-label { 
          width: 150px; 
          text-align: right; 
          margin-right: 20px; 
          font-weight: bold;
        }
        .total-amount { 
          font-weight: bold; 
          width: 120px; 
          text-align: right; 
        }
        .final-total { 
          border-top: 2px solid ${this.brandColor}; 
          padding-top: 15px; 
          font-size: 20px; 
          font-weight: bold;
          color: ${this.brandColor};
        }
        .status-badge { 
          padding: 6px 12px; 
          border-radius: 4px; 
          font-size: 12px; 
          font-weight: bold; 
          display: inline-block;
          margin-left: 10px;
        }
        .status-paid { background-color: #d4edda; color: #155724; }
        .status-unpaid { background-color: #fff3cd; color: #856404; }
        .status-delivered { background-color: #d4edda; color: #155724; }
        .status-pending { background-color: #fff3cd; color: #856404; }
        .status-shipped { background-color: #cce5ff; color: #004085; }
        .status-cancelled { background-color: #f8d7da; color: #721c24; }
        .status-processing { background-color: #cce5ff; color: #004085; }
        .status-failed { background-color: #f8d7da; color: #721c24; }
        .status-refunded { background-color: #fff3cd; color: #856404; }
        .footer { 
          margin-top: 50px; 
          text-align: center; 
          font-size: 12px; 
          color: #666; 
          border-top: 1px solid #ddd; 
          padding-top: 20px; 
        }
      }
      @media print {
        body { margin: 0; }
        .invoice-container { max-width: none; }
      }
    `;
  };

  // Generate invoice header
  private generateInvoiceHeader = (): string => {
    return `
      <div class="header">
        <div class="company-name">${this.companyName}</div>
        <div class="invoice-title">INVOICE</div>
      </div>
    `;
  };

  // Generate invoice details section
  private generateInvoiceDetails = (order: InvoiceOrder): string => {
    return `
      <div class="invoice-details">
        <div class="invoice-info">
          <div class="section-title">Invoice Details</div>
          <div class="info-row">
            <span class="info-label">Invoice #:</span>
            <span>${order.id.slice(-8)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Order Date:</span>
            <span>${new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Order Status:</span>
            <span class="status-badge status-${order.status.toLowerCase()}">${
      order.status
    }</span>
          </div>
          <div class="info-row">
            <span class="info-label">Payment Status:</span>
            <span class="status-badge status-${order.paymentStatus.toLowerCase()}">${
      order.paymentStatus
    }</span>
          </div>
          ${
            order.payment?.transactionId
              ? `
          <div class="info-row">
            <span class="info-label">Transaction ID:</span>
            <span>${order.payment.transactionId}</span>
          </div>`
              : ""
          }
        </div>
        
        <div class="customer-info">
          <div class="section-title">Customer Information</div>
          <div class="info-row">
            <span class="info-label">Name:</span>
            <span>${order.customer?.name || "N/A"}</span>
          </div>
          ${
            order.customer?.Address
              ? `
          <div class="info-row">
            <span class="info-label">Address:</span>
            <span>${this.formatAddress(order.customer.Address)}</span>
          </div>`
              : ""
          }
        </div>
      </div>
    `;
  };

  // Generate items table
  private generateItemsTable = (order: InvoiceOrder): string => {
    const itemsRows =
      order.orderItems
        ?.map(
          (item) => `
      <tr>
        <td>${this.getProductName(item.product)}</td>
        <td>${item.quantity}</td>
        <td>$${item.product.price.toFixed(2)}</td>
        <td>$${(item.product.price * item.quantity).toFixed(2)}</td>
      </tr>
    `
        )
        .join("") || '<tr><td colspan="4">No items</td></tr>';

    return `
      <table class="items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>
    `;
  };

  // Generate total section
  private generateTotalSection = (order: InvoiceOrder): string => {
    return `
      <div class="total-section">
        <div class="total-row">
          <div class="total-label">Subtotal:</div>
          <div class="total-amount">$${order.totalAmount.toFixed(2)}</div>
        </div>
        <div class="total-row final-total">
          <div class="total-label">Total Amount:</div>
          <div class="total-amount">$${order.totalAmount.toFixed(2)}</div>
        </div>
      </div>
    `;
  };

  // Generate invoice footer
  private generateInvoiceFooter = (): string => {
    return `
      <div class="footer">
        <p><strong>Thank you for your business!</strong></p>
        <p>${this.companyName} | Email: ${this.companyEmail} | Phone: ${
      this.companyPhone
    }</p>
        <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
      </div>
    `;
  };
}

// Hook for using the PDF generator
export const useInvoicePDFGenerator = (config?: InvoicePDFGeneratorProps) => {
  const pdfGenerator = new InvoicePDFGenerator(config);

  return {
    generatePDF: pdfGenerator.generatePDF,
  };
};

// Default export for the generator class
export default InvoicePDFGenerator;
