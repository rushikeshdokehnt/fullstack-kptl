package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.GangMaster;

public interface GangMasterRepository extends JpaRepository<GangMaster, UUID> {

	boolean existsByGangCode(String gangCode);

	Page<GangMaster> findByVendorMasterVendorId(UUID vendorId, Pageable pageable);
}
