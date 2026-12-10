package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.SectionMaster;

public interface SectionMasterRepository extends JpaRepository<SectionMaster, UUID> {

	boolean existsByProjectMasterProjectIdAndSectionName(UUID projectId, String sectionName);

}
