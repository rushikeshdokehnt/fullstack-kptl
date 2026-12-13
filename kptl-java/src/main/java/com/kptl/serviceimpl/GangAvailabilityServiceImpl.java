package com.kptl.serviceimpl;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.GangAvailability;
import com.kptl.entity.GangDetails;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.mapper.GangAvailabilityMapper;
import com.kptl.repository.GangAvailabilityRepository;
import com.kptl.repository.GangDetailsRepository;
import com.kptl.request.dto.AddGangAvailabilityDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.GangAvailabilityResponseDto;
import com.kptl.service.GangAvailabilityService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GangAvailabilityServiceImpl implements GangAvailabilityService {

	private final GangAvailabilityRepository gangAvailabilityRepository;
	private final GangDetailsRepository gangDetailsRepository;
	private final GangAvailabilityMapper gangAvailabilityMapper;

	@Override
	public ResponseEntity<ApiResponseDto> addAvailability(AddGangAvailabilityDto dto) {
		GangDetails gang = gangDetailsRepository.findById(dto.getGangId())
				.orElseThrow(() -> new ResourceNotFoundException("Gang not found with id: " + dto.getGangId()));

		GangAvailability availability = GangAvailability.builder()
				.gangDetails(gang)
				.availableFrom(dto.getAvailableFrom())
				.availableUntil(dto.getAvailableUntil())
				.availableManpower(dto.getAvailableManpower())
				.workingHoursPerDay(dto.getWorkingHoursPerDay())
				.isAvailable(dto.getIsAvailable() != null ? dto.getIsAvailable() : true)
				.reason(dto.getReason())
				.build();

		gangAvailabilityRepository.save(availability);

		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseDto.builder()
				.success(true)
				.message("Gang availability added successfully")
				.data(gangAvailabilityMapper.toResponseDto(availability))
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getAvailabilityByGangId(Long gangId) {
		List<GangAvailabilityResponseDto> list = gangAvailabilityRepository
				.findByGangDetailsGangIdAndDeletedDateIsNullOrderByAvailableFromDesc(gangId)
				.stream()
				.map(gangAvailabilityMapper::toResponseDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Gang availability fetched successfully")
				.data(list)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> updateAvailability(Long availabilityId, AddGangAvailabilityDto dto) {
		GangAvailability availability = gangAvailabilityRepository.findById(availabilityId)
				.orElseThrow(() -> new ResourceNotFoundException("Availability not found with id: " + availabilityId));

		if (dto.getAvailableFrom() != null)
			availability.setAvailableFrom(dto.getAvailableFrom());
		if (dto.getAvailableUntil() != null)
			availability.setAvailableUntil(dto.getAvailableUntil());
		availability.setAvailableManpower(dto.getAvailableManpower());
		availability.setWorkingHoursPerDay(dto.getWorkingHoursPerDay());
		if (dto.getIsAvailable() != null)
			availability.setIsAvailable(dto.getIsAvailable());
		availability.setReason(dto.getReason());

		gangAvailabilityRepository.save(availability);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Gang availability updated successfully")
				.data(gangAvailabilityMapper.toResponseDto(availability))
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> deleteAvailability(Long availabilityId) {
		GangAvailability availability = gangAvailabilityRepository.findById(availabilityId)
				.orElseThrow(() -> new ResourceNotFoundException("Availability not found with id: " + availabilityId));
		availability.setDeletedDate(Instant.now());
		gangAvailabilityRepository.save(availability);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Gang availability deleted successfully")
				.build());
	}
}
