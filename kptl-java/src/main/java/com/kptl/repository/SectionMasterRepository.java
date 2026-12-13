package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.SectionMaster;

public interface SectionMasterRepository extends JpaRepository<SectionMaster, UUID> {

	boolean existsByProjectMasterProjectIdAndSectionName(UUID projectId, String sectionName);

	Page<SectionMaster> findByDeletedDateIsNull(Pageable pageable);

	Page<SectionMaster> findByProjectMasterProjectIdAndDeletedDateIsNull(UUID projectId, Pageable pageable);

	List<SectionMaster> findByProjectMasterProjectIdAndDeletedDateIsNullOrderBySectionNumberAsc(UUID projectId);

	List<SectionMaster> findByDeletedDateIsNullOrderBySectionNumberAsc();

}
