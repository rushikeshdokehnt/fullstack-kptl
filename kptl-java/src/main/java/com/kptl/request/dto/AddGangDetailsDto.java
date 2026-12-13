package com.kptl.request.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddGangDetailsDto {

	private UUID vendorId;
	private String gangCode;
	private String gangName;
	private Integer gangSize;
	private String supervisorName;
	private String supervisorContact;
	private BigDecimal gangLatitude;
	private BigDecimal gangLongitude;
}
