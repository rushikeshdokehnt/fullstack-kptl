package com.kptl.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.RbacMaster;


public interface RbacRepository extends JpaRepository<RbacMaster, Long> {

	List<RbacMaster> findByRoleMasterRoleId(Long roleId);

}
