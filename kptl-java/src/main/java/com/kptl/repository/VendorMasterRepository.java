package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.VendorMaster;

public interface VendorMasterRepository extends JpaRepository<VendorMaster, UUID> {

	boolean existsByVendorCode(String vendorCode);

	Page<VendorMaster> findByDeletedDateIsNull(Pageable pageable);

	List<VendorMaster> findByDeletedDateIsNull(Sort sort);
}
