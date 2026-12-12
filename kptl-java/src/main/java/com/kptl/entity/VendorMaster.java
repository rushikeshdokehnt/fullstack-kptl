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
@Table(name = "vendor_master")
@Getter
@Setter
public class VendorMaster extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID vendorId;

	@Column(nullable = false)
	private String vendorName;

	@Column(nullable = false, unique = true)
	private String vendorCode;

	private String contactPerson;

	private String phone;

	private String email;

	private String gstNumber;

	@Column(length = 500)
	private String address;

	private String status;
}
