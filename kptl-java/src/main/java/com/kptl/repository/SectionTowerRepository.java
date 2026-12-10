package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.SectionTower;

public interface SectionTowerRepository extends JpaRepository<SectionTower, UUID> {

	boolean existsBySectionMasterSectionIdAndTowerMasterTowerId(UUID sectionId, UUID towerId);

	Page<SectionTower> findBySectionMasterSectionId(UUID sectionId, Pageable pageable);

}
