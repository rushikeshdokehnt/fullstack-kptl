package com.kptl.response.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class GangAvailabilityResponseDto {

	private Long availabilityId;
	private Long gangId;
	private LocalDate availableFrom;
	private LocalDate availableUntil;
	private Integer availableManpower;
	private BigDecimal workingHoursPerDay;
	private Boolean isAvailable;
	private String reason;
}
