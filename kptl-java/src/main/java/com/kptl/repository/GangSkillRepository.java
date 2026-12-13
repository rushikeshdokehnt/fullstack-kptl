package com.kptl.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.GangSkill;

public interface GangSkillRepository extends JpaRepository<GangSkill, Long> {

	List<GangSkill> findByGangDetailsGangIdAndDeletedDateIsNull(Long gangId);

	boolean existsByGangDetailsGangIdAndActivityTypeMasterActivityTypeId(Long gangId, Long activityTypeId);
}
