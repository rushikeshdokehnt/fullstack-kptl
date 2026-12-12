package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.VendorMaster;

public interface VendorMasterRepository extends JpaRepository<VendorMaster, UUID> {

	boolean existsByVendorCode(String vendorCode);
}
