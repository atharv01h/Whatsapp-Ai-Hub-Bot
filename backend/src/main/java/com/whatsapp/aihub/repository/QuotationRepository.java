package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    Optional<Quotation> findByQuotationNumber(String quotationNumber);
    List<Quotation> findByContactId(Long contactId);
    List<Quotation> findAllByOrderByCreatedAtDesc();
}
