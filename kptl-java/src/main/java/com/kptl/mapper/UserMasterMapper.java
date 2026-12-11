package com.kptl.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.kptl.entity.UserMaster;
import com.kptl.request.dto.RegisterRequestDto;


@Mapper(componentModel = "spring")
public interface UserMasterMapper {

	@Mapping(target = "userId", ignore = true)
	@Mapping(target = "password", ignore = true)
	@Mapping(target = "createdDate", ignore = true)
	@Mapping(target = "status", ignore = true)
	UserMaster toEntity(RegisterRequestDto registerRequestDto);
}
