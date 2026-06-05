package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.AiModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AiModelRepository extends JpaRepository<AiModel, Long> {
    List<AiModel> findByProviderName(String providerName);
    Optional<AiModel> findByIsPrimaryTrue();
    Optional<AiModel> findByIsFallbackTrue();
    Optional<AiModel> findByModelId(String modelId);
    List<AiModel> findByIsActiveTrue();
}
