package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.ProjectMaster;

public interface ProjectMasterRepository extends JpaRepository<ProjectMaster, UUID>{

	boolean existsByProjectCode(String projectCode);

}
