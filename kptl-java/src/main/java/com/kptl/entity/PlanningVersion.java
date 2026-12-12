package com.kptl.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "planning_version")
@Getter
@Setter
public class PlanningVersion extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID versionId;

	@Column(nullable = false)
	private String versionName;

	private String status;
}
