package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.BroadcastCampaign;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BroadcastCampaignRepository extends JpaRepository<BroadcastCampaign, Long> {
    List<BroadcastCampaign> findAllByOrderByCreatedAtDesc();
}
