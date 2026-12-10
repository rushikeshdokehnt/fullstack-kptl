package com.kptl.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Entity
@Setter
@Getter
public class ProjectMaster extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID projectId;

	@Column(nullable = false)
	private String projectName;

	@Column(nullable = false, unique = true)
	private String projectCode;

	private String clientName;

	private String projectManagerName;

	private Integer voltageLevel;

	 @Column(precision = 10, scale = 3)
	private BigDecimal lengthInKm;

	private String state;

	private String district;

	private Instant startDate;

	private Instant targetCompletionDate;

	private String projectStatus;

}
