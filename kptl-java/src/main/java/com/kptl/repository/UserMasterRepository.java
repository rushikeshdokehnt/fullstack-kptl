package com.kptl.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.kptl.entity.UserMaster;

public interface UserMasterRepository extends JpaRepository<UserMaster, Long>{

	Optional<UserMaster> findByEmail(String email);

}
