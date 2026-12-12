package com.kptl.serviceimpl;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.GangMaster;
import com.kptl.entity.VendorMaster;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.mapper.GangMapper;
import com.kptl.repository.GangMasterRepository;
import com.kptl.repository.VendorMasterRepository;
import com.kptl.request.dto.AddGangDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.GangResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.service.GangService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GangServiceImpl implements GangService {

	private final GangMasterRepository gangMasterRepository;
	private final VendorMasterRepository vendorMasterRepository;
	private final GangMapper gangMapper;

	@Override
	public ResponseEntity<ApiResponseDto> addGang(AddGangDto addGangDto) {
		if (gangMasterRepository.existsByGangCode(addGangDto.getGangCode())) {
			throw new DuplicateResourceException("Gang already exists with code: " + addGangDto.getGangCode());
		}

		VendorMaster vendor = vendorMasterRepository.findById(addGangDto.getVendorId())
				.orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + addGangDto.getVendorId()));

		GangMaster gang = gangMapper.toGangMaster(addGangDto);
		gang.setVendorMaster(vendor);
		if (gang.getStatus() == null || gang.getStatus().isBlank()) {
			gang.setStatus("ACTIVE");
		}
		gangMasterRepository.save(gang);

		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseDto.builder()
				.success(true)
				.message("Gang created successfully")
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getGangs(UUID vendorId, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("gangName").ascending());
		Page<GangMaster> gangPage = (vendorId != null)
				? gangMasterRepository.findByVendorMasterVendorId(vendorId, pageable)
				: gangMasterRepository.findAll(pageable);

		List<GangResponseDto> content = gangPage.getContent().stream()
				.map(gangMapper::toGangResponseDto)
				.collect(Collectors.toList());

		PagedResponseDto<GangResponseDto> paged = PagedResponseDto.<GangResponseDto>builder()
				.content(content)
				.page(gangPage.getNumber())
				.size(gangPage.getSize())
				.totalElements(gangPage.getTotalElements())
				.totalPages(gangPage.getTotalPages())
				.last(gangPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Gangs fetched successfully")
				.data(paged)
				.build());
	}
}
