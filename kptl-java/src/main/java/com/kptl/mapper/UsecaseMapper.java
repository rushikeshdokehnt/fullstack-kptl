package com.kptl.mapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.kptl.entity.UseCases;
import com.kptl.response.dto.UsecaseResponseDto;



@Mapper(componentModel = "spring")
public interface UsecaseMapper {

	UseCases toEntity(String useCases);
	
	UsecaseResponseDto toResponseDto(UseCases useCases);

    // List of Entities to List of Response DTOs
    List<UsecaseResponseDto> toResponseDtoList(List<UseCases> useCases);
  
}
