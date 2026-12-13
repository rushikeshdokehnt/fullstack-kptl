package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.GangDetails;

public interface GangDetailsRepository extends JpaRepository<GangDetails, Long> {

	boolean existsByGangCode(String gangCode);

	Page<GangDetails> findByDeletedDateIsNull(Pageable pageable);

	Page<GangDetails> findByVendorMasterVendorIdAndDeletedDateIsNull(UUID vendorId, Pageable pageable);
}
