package com.kptl.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.ProjectMaster;

public interface ProjectMasterRepository extends JpaRepository<ProjectMaster, UUID> {

	boolean existsByProjectCode(String projectCode);

	Page<ProjectMaster> findByDeletedDateIsNull(Pageable pageable);

	List<ProjectMaster> findByDeletedDateIsNull(Sort sort);

}
