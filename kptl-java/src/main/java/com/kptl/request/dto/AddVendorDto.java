package com.kptl.request.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddVendorDto {

	private String vendorName;
	private String vendorCode;
	private String contactPerson;
	private String phone;
	private String email;
	private String gstNumber;
	private String address;
	private String status;
}
