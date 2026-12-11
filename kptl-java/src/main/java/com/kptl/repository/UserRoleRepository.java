package com.kptl.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.UserRole;


public interface UserRoleRepository extends JpaRepository<UserRole, Long> {

	Optional<UserRole> findByUserMasterUserId(Long userId);

}
