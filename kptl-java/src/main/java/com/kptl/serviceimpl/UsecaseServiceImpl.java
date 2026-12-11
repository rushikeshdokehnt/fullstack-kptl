package com.kptl.serviceimpl;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import com.kptl.entity.UseCases;
import com.kptl.exception.BadRequestException;
import com.kptl.mapper.UsecaseMapper;
import com.kptl.repository.UsecaseRepository;
import com.kptl.request.dto.UsecaseRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.UsecaseResponseDto;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class UsecaseServiceImpl implements com.kptl.service.UsecaseService {

    private final UsecaseRepository usecaseRepository;
    private final UsecaseMapper usecaseMapper;

    @Override
    public ResponseEntity<ApiResponseDto> addUsecases(
            HttpServletRequest request,
            UsecaseRequestDto useCases) {

        log.info("Adding usecases: {}", useCases);

        if (useCases == null || useCases.getUseCases() == null
                || useCases.getUseCases().isEmpty()) {

            throw new BadRequestException(
                    "Please provide at least one usecase.");
        }

        List<UseCases> usecaseEntities = useCases.getUseCases().stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .distinct()
                .map(usecaseMapper::toEntity)
                .toList();

        if (usecaseEntities.isEmpty()) {
            throw new BadRequestException(
                    "Please provide valid usecases.");
        }

        List<UseCases> savedUsecases =
                usecaseRepository.saveAll(usecaseEntities);

        ApiResponseDto response = ApiResponseDto.builder()
                .success(true)
                .message("Usecases added successfully.")
                .data(savedUsecases)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Override
    public ResponseEntity<ApiResponseDto> usecasesList() {

        List<UseCases> all = usecaseRepository.findAll();

        List<UsecaseResponseDto> responseList =
                usecaseMapper.toResponseDtoList(all);

        ApiResponseDto response = ApiResponseDto.builder()
                .success(true)
                .message("Usecases list retrieved successfully.")
                .data(responseList)
                .build();

        return ResponseEntity.ok(response);
    }
}