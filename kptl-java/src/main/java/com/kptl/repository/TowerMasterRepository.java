package com.kptl.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.TowerMaster;

public interface TowerMasterRepository extends JpaRepository<TowerMaster, UUID> {

}
