package com.kptl.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.ProjectRules;

public interface ProjectRulesRepository extends JpaRepository<ProjectRules, UUID> {

	Optional<ProjectRules> findByProjectMasterProjectIdAndDeletedDateIsNull(UUID projectId);
}
