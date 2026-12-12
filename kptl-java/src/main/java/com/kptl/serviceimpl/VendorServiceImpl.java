package com.kptl.serviceimpl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.VendorMaster;
import com.kptl.exception.DuplicateResourceException;
import com.kptl.mapper.VendorMapper;
import com.kptl.repository.VendorMasterRepository;
import com.kptl.request.dto.AddVendorDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.PagedResponseDto;
import com.kptl.response.dto.VendorDropdownDto;
import com.kptl.response.dto.VendorResponseDto;
import com.kptl.service.VendorService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VendorServiceImpl implements VendorService {

	private final VendorMasterRepository vendorMasterRepository;
	private final VendorMapper vendorMapper;

	@Override
	public ResponseEntity<ApiResponseDto> addVendor(AddVendorDto addVendorDto) {
		if (vendorMasterRepository.existsByVendorCode(addVendorDto.getVendorCode())) {
			throw new DuplicateResourceException("Vendor already exists with code: " + addVendorDto.getVendorCode());
		}

		VendorMaster vendor = vendorMapper.toVendorMaster(addVendorDto);
		if (vendor.getStatus() == null || vendor.getStatus().isBlank()) {
			vendor.setStatus("ACTIVE");
		}
		vendorMasterRepository.save(vendor);

		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponseDto.builder()
				.success(true)
				.message("Vendor created successfully")
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getVendors(int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("vendorName").ascending());
		Page<VendorMaster> vendorPage = vendorMasterRepository.findAll(pageable);

		List<VendorResponseDto> content = vendorPage.getContent().stream()
				.map(vendorMapper::toVendorResponseDto)
				.collect(Collectors.toList());

		PagedResponseDto<VendorResponseDto> paged = PagedResponseDto.<VendorResponseDto>builder()
				.content(content)
				.page(vendorPage.getNumber())
				.size(vendorPage.getSize())
				.totalElements(vendorPage.getTotalElements())
				.totalPages(vendorPage.getTotalPages())
				.last(vendorPage.isLast())
				.build();

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Vendors fetched successfully")
				.data(paged)
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getVendorDropdown() {
		List<VendorDropdownDto> dropdown = vendorMasterRepository.findAll(Sort.by("vendorName").ascending())
				.stream()
				.map(vendorMapper::toVendorDropdownDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Vendor dropdown fetched successfully")
				.data(dropdown)
				.build());
	}
}
