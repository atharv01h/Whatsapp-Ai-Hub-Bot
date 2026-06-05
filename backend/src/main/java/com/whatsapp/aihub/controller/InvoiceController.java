package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.Contact;
import com.whatsapp.aihub.entity.Invoice;
import com.whatsapp.aihub.entity.Quotation;
import com.whatsapp.aihub.repository.ContactRepository;
import com.whatsapp.aihub.repository.InvoiceRepository;
import com.whatsapp.aihub.repository.QuotationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceRepository invoiceRepository;
    private final QuotationRepository quotationRepository;
    private final ContactRepository contactRepository;

    // ─── Invoices ──────────────────────────────────────────────────────────────
    @GetMapping("/invoices")
    public ResponseEntity<ApiResponse<List<Invoice>>> getAllInvoices() {
        return ResponseEntity.ok(ApiResponse.ok(invoiceRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PostMapping("/invoices")
    public ResponseEntity<ApiResponse<Invoice>> createInvoice(@RequestBody Invoice invoice) {
        if (invoice.getContact() != null && invoice.getContact().getId() != null) {
            Contact contact = contactRepository.findById(invoice.getContact().getId()).orElse(null);
            invoice.setContact(contact);
        }
        invoice.setInvoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        if (invoice.getStatus() == null) invoice.setStatus("UNPAID");
        Invoice saved = invoiceRepository.save(invoice);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PutMapping("/invoices/{id}/pay")
    public ResponseEntity<ApiResponse<Invoice>> payInvoice(@PathVariable Long id) {
        return invoiceRepository.findById(id).map(invoice -> {
            invoice.setStatus("PAID");
            invoiceRepository.save(invoice);
            return ResponseEntity.ok(ApiResponse.ok(invoice));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── Quotations ─────────────────────────────────────────────────────────────
    @GetMapping("/quotations")
    public ResponseEntity<ApiResponse<List<Quotation>>> getAllQuotations() {
        return ResponseEntity.ok(ApiResponse.ok(quotationRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PostMapping("/quotations")
    public ResponseEntity<ApiResponse<Quotation>> createQuotation(@RequestBody Quotation quotation) {
        if (quotation.getContact() != null && quotation.getContact().getId() != null) {
            Contact contact = contactRepository.findById(quotation.getContact().getId()).orElse(null);
            quotation.setContact(contact);
        }
        quotation.setQuotationNumber("QTN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        if (quotation.getStatus() == null) quotation.setStatus("DRAFT");
        Quotation saved = quotationRepository.save(quotation);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PutMapping("/quotations/{id}/status")
    public ResponseEntity<ApiResponse<Quotation>> updateQuotationStatus(@PathVariable Long id, @RequestBody Quotation update) {
        return quotationRepository.findById(id).map(quotation -> {
            quotation.setStatus(update.getStatus());
            quotationRepository.save(quotation);
            return ResponseEntity.ok(ApiResponse.ok(quotation));
        }).orElse(ResponseEntity.notFound().build());
    }
}
