package com.kptl.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.kptl.entity.GangAllocation;

@Repository
public interface GangAllocationRepository extends JpaRepository<GangAllocation, Long> {
}
