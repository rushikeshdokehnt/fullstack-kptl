package com.kptl.response.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class GangDetailsResponseDto {

	private Long gangId;
	private UUID vendorId;
	private String vendorName;
	private String gangCode;
	private String gangName;
	private Integer gangSize;
	private String supervisorName;
	private String supervisorContact;
	private BigDecimal gangLatitude;
	private BigDecimal gangLongitude;
}
