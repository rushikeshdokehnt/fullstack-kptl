package com.kptl.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
public class UseCases extends Auditable{

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "use_case_id")
    private Long useCaseId;

    @Column(name = "use_cases", nullable = false, unique = true)
    private String useCases;
}
