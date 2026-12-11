package com.kptl.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.UseCases;

public interface UsecaseRepository extends JpaRepository<UseCases, Long>{

}
