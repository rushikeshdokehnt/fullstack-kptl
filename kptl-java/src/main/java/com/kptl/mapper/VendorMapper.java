package com.kptl.mapper;

import org.mapstruct.Mapper;

import com.kptl.entity.VendorMaster;
import com.kptl.request.dto.AddVendorDto;
import com.kptl.response.dto.VendorDropdownDto;
import com.kptl.response.dto.VendorResponseDto;

@Mapper(componentModel = "spring")
public interface VendorMapper {

	VendorMaster toVendorMaster(AddVendorDto addVendorDto);

	VendorResponseDto toVendorResponseDto(VendorMaster vendorMaster);

	VendorDropdownDto toVendorDropdownDto(VendorMaster vendorMaster);
}
