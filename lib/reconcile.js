// lib/reconcile.js
export function reconcileCase(pages) {
  const formKhaPages = pages.filter(p => p.docType === 'FormKha');
  const invoicePages = pages.filter(p => p.docType === 'Invoice');
  const swiftPages = pages.filter(p => p.docType === 'SwiftCopy');
  
  const discrepancies = [];
  let invoiceTotal = 0;
  let swiftTotal = 0;
  let formKhaValue = 0;

  // Get Form KHA FOB value
  const formKha = formKhaPages[0]?.fields;
  if (formKha?.fob_value_usd) {
    formKhaValue = parseFloat(formKha.fob_value_usd) || 0;
  }

  // Calculate invoice total
  invoicePages.forEach(page => {
    const amount = parseFloat(page.fields?.amount) || 0;
    invoiceTotal += amount;
  });

  // Calculate SWIFT total
  swiftPages.forEach(page => {
    const amount = parseFloat(page.fields?.amount) || 0;
    swiftTotal += amount;
  });

  // Business rule checks
  if (formKhaPages.length === 0) {
    discrepancies.push({
      code: 'MISSING_FORM_KHA',
      severity: 'error',
      message: 'Form KHA is required but not found',
      pages: []
    });
  }

  if (invoicePages.length === 0) {
    discrepancies.push({
      code: 'MISSING_INVOICES',
      severity: 'warning',
      message: 'No invoices found',
      pages: []
    });
  }

  if (Math.abs(invoiceTotal - formKhaValue) > 1) { // Allow $1 tolerance
    discrepancies.push({
      code: 'INVOICE_TOTAL_MISMATCH',
      severity: 'error',
      message: `Invoice total ($${invoiceTotal.toFixed(2)}) doesn't match Form KHA FOB value ($${formKhaValue.toFixed(2)})`,
      pages: [...formKhaPages.map(p => p.id), ...invoicePages.map(p => p.id)]
    });
  }

  if (swiftTotal < formKhaValue) {
    discrepancies.push({
      code: 'SWIFT_INSUFFICIENT',
      severity: 'warning', 
      message: `SWIFT total ($${swiftTotal.toFixed(2)}) is less than Form KHA FOB value ($${formKhaValue.toFixed(2)})`,
      pages: [...formKhaPages.map(p => p.id), ...swiftPages.map(p => p.id)]
    });
  }

  // Check for missing required fields
  if (formKha) {
    const requiredFields = ['importer_name', 'exporter_name', 'fob_value_usd'];
    requiredFields.forEach(field => {
      if (!formKha[field]) {
        discrepancies.push({
          code: `MISSING_${field.toUpperCase()}`,
          severity: 'error',
          message: `Required field '${field}' is missing from Form KHA`,
          pages: formKhaPages.map(p => p.id)
        });
      }
    });
  }

  return {
    invoiceTotal,
    swiftTotal,
    formKhaValue,
    discrepancies,
    status: discrepancies.some(d => d.severity === 'error') ? 'errors' : 
            discrepancies.length > 0 ? 'warnings' : 'clean'
  };
}

export function validateField(fieldName, value, docType) {
  const validations = {
    FormKha: {
      fob_value_usd: (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 ? null : 'Must be a positive number';
      },
      importer_name: (val) => val?.trim() ? null : 'Required field',
      exporter_name: (val) => val?.trim() ? null : 'Required field'
    },
    Invoice: {
      amount: (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 ? null : 'Must be a positive number';
      },
      invoice_number: (val) => val?.trim() ? null : 'Required field'
    },
    SwiftCopy: {
      amount: (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 ? null : 'Must be a positive number';
      }
    }
  };

  const docValidations = validations[docType];
  if (!docValidations || !docValidations[fieldName]) {
    return null;
  }

  return docValidations[fieldName](value);
}