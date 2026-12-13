package com.kptl.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.GangAvailability;

public interface GangAvailabilityRepository extends JpaRepository<GangAvailability, Long> {

	List<GangAvailability> findByGangDetailsGangIdAndDeletedDateIsNullOrderByAvailableFromDesc(Long gangId);
}
