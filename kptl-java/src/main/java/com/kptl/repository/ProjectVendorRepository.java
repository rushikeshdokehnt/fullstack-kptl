package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.ProjectVendor;

public interface ProjectVendorRepository extends JpaRepository<ProjectVendor, UUID> {

	List<ProjectVendor> findByProjectMasterProjectIdAndDeletedDateIsNull(UUID projectId);
}
