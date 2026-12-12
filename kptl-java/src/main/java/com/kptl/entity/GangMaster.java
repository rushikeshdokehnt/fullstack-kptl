package com.kptl.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "gang_master")
@Getter
@Setter
public class GangMaster extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID gangId;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "vendor_id", nullable = false)
	private VendorMaster vendorMaster;

	@Column(nullable = false)
	private String gangName;

	@Column(nullable = false, unique = true)
	private String gangCode;

	private String skillType;

	private String leaderName;

	private String leaderPhone;

	private Integer memberCount;

	private String status;
}
