package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.SectionMaster;

public interface SectionMasterRepository extends JpaRepository<SectionMaster, UUID> {

	boolean existsByProjectMasterProjectIdAndSectionName(UUID projectId, String sectionName);

	Page<SectionMaster> findByProjectMasterProjectId(UUID projectId, Pageable pageable);

	List<SectionMaster> findByProjectMasterProjectIdOrderBySectionNumberAsc(UUID projectId);

	List<SectionMaster> findAllByOrderBySectionNumberAsc();

}
