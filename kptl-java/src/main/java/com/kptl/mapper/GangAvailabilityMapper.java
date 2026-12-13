package com.kptl.mapper;

import java.time.LocalDate;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.kptl.entity.GangAvailability;
import com.kptl.response.dto.GangAvailabilityResponseDto;

@Mapper(componentModel = "spring")
public interface GangAvailabilityMapper {

	@Mapping(source = "gangDetails.gangId", target = "gangId")
	@Mapping(target = "isAvailable", expression = "java(computeEffectiveAvailable(availability))")
	GangAvailabilityResponseDto toResponseDto(GangAvailability availability);

	default Boolean computeEffectiveAvailable(GangAvailability a) {
		LocalDate today = LocalDate.now();
		boolean inRange = (a.getAvailableFrom() == null || !today.isBefore(a.getAvailableFrom()))
				&& (a.getAvailableUntil() == null || !today.isAfter(a.getAvailableUntil()));
		return Boolean.TRUE.equals(a.getIsAvailable()) && inRange;
	}
}
