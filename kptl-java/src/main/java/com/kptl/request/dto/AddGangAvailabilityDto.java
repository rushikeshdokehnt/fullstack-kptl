package com.kptl.request.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddGangAvailabilityDto {

	private Long gangId;
	private LocalDate availableFrom;
	private LocalDate availableUntil;
	private Integer availableManpower;
	private BigDecimal workingHoursPerDay;
	private Boolean isAvailable;
	private String reason;
}
