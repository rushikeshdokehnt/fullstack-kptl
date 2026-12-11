package com.kptl.mapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.kptl.entity.RoleMaster;
import com.kptl.response.dto.RoleDropdownResponseDto;

@Mapper(componentModel = "spring")
public interface RoleMasterMapper {

	RoleDropdownResponseDto toRoleDropdown(RoleMaster roleMaster);
	
	List<RoleDropdownResponseDto> toRoleDropdownList(
            List<RoleMaster> roleMasterList);
}
