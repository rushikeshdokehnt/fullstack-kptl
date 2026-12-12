package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.kptl.request.dto.AddVendorDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.VendorService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/vendors")
@RequiredArgsConstructor
public class VendorController {

	private final VendorService vendorService;

	@PostMapping("/add")
	public ResponseEntity<ApiResponseDto> addVendor(@RequestBody AddVendorDto addVendorDto) {
		return vendorService.addVendor(addVendorDto);
	}

	@GetMapping
	public ResponseEntity<ApiResponseDto> getVendors(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return vendorService.getVendors(page, size);
	}

	@GetMapping("/dropdown")
	public ResponseEntity<ApiResponseDto> getVendorDropdown() {
		return vendorService.getVendorDropdown();
	}
}
