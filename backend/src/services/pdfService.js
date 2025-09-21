const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');

class PDFService {
  constructor() {
    this.browser = null;
  }

  // Initialize browser instance
  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu'
        ]
      });
    }
    return this.browser;
  }

  // Generate PDF from HTML content
  async generatePDF(htmlContent, outputPath) {
    let page = null;
    
    try {
      const browser = await this.initBrowser();
      page = await browser.newPage();
      
      // Set viewport for consistent rendering
      await page.setViewport({ width: 1200, height: 1600 });
      
      // Set content with base URL for relative paths
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });

      // Generate PDF with ATS-friendly settings
      const pdfBuffer = await page.pdf({
        path: outputPath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0.5in',
          bottom: '0.5in',
          left: '0.5in',
          right: '0.5in'
        },
        preferCSSPageSize: true
      });

      return pdfBuffer;
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error('Failed to generate PDF: ' + error.message);
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  // Generate PDF buffer without saving to file
  async generatePDFBuffer(htmlContent) {
    let page = null;
    
    try {
      const browser = await this.initBrowser();
      page = await browser.newPage();
      
      await page.setViewport({ width: 1200, height: 1600 });
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0.5in',
          bottom: '0.5in',
          left: '0.5in',
          right: '0.5in'
        }
      });

      return pdfBuffer;
    } catch (error) {
      console.error('PDF buffer generation error:', error);
      throw new Error('Failed to generate PDF buffer: ' + error.message);
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  // Clean up browser instance
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  // Get PDF info/metadata
  async getPDFInfo(filePath) {
    try {
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        exists: true
      };
    } catch (error) {
      return {
        exists: false,
        error: error.message
      };
    }
  }

  // Validate HTML content before PDF generation
  validateHTMLContent(htmlContent) {
    if (!htmlContent || typeof htmlContent !== 'string') {
      throw new Error('Invalid HTML content provided');
    }

    if (htmlContent.trim().length === 0) {
      throw new Error('Empty HTML content provided');
    }

    // Basic HTML structure validation
    if (!htmlContent.includes('<html') && !htmlContent.includes('<body')) {
      throw new Error('HTML content appears to be malformed');
    }

    return true;
  }

  // Optimize HTML for PDF generation
  optimizeHTMLForPDF(htmlContent) {
    // Add CSS optimizations for PDF
    const optimizedCSS = `
      <style>
        * {
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        
        body {
          font-family: 'Arial', 'Helvetica', sans-serif;
          line-height: 1.6;
          color: #333;
        }
        
        @media print {
          .page-break {
            page-break-before: always;
          }
          
          .no-break {
            page-break-inside: avoid;
          }
        }
        
        @page {
          margin: 0.5in;
          size: A4;
        }
      </style>
    `;

    // Insert CSS into HTML
    if (htmlContent.includes('</head>')) {
      return htmlContent.replace('</head>', optimizedCSS + '</head>');
    } else if (htmlContent.includes('<body')) {
      return htmlContent.replace('<body', optimizedCSS + '<body');
    } else {
      return optimizedCSS + htmlContent;
    }
  }
}

// Create singleton instance
const pdfService = new PDFService();

// Graceful shutdown handling
process.on('SIGINT', async () => {
  console.log('Closing PDF service browser...');
  await pdfService.closeBrowser();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Closing PDF service browser...');
  await pdfService.closeBrowser();
  process.exit(0);
});

module.exports = pdfService;
