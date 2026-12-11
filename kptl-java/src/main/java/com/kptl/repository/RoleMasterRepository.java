package com.kptl.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.kptl.entity.RoleMaster;


public interface RoleMasterRepository extends JpaRepository<RoleMaster, Long>{

	Optional<RoleMaster> findByRoleId(Long roleId);

	Optional<RoleMaster> findByRoleName(String roleName);

}
