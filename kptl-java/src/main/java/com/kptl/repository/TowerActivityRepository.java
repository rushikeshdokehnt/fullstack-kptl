package com.kptl.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.TowerActivity;
import com.kptl.enums.ActivityType;

public interface TowerActivityRepository extends JpaRepository<TowerActivity, UUID> {

	List<TowerActivity> findByTowerMasterTowerIdAndDeletedDateIsNull(UUID towerId);

	Optional<TowerActivity> findByTowerMasterTowerIdAndActivityTypeAndDeletedDateIsNull(
			UUID towerId, ActivityType activityType);
}
