package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.SectionTower;

public interface SectionTowerRepository extends JpaRepository<SectionTower, UUID> {

	boolean existsBySectionMasterSectionIdAndTowerMasterTowerId(UUID sectionId, UUID towerId);

	Page<SectionTower> findByDeletedDateIsNull(Pageable pageable);

	Page<SectionTower> findBySectionMasterSectionIdAndDeletedDateIsNull(UUID sectionId, Pageable pageable);

	Page<SectionTower> findBySectionMasterProjectMasterProjectIdAndDeletedDateIsNull(UUID projectId, Pageable pageable);

	List<SectionTower> findBySectionMasterSectionIdAndDeletedDateIsNull(UUID sectionId);

}
