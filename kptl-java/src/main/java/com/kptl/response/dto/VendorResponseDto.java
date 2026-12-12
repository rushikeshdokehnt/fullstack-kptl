package com.kptl.response.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VendorResponseDto {

	private UUID vendorId;
	private String vendorName;
	private String vendorCode;
	private String contactPerson;
	private String phone;
	private String email;
	private String gstNumber;
	private String address;
	private String status;
}
