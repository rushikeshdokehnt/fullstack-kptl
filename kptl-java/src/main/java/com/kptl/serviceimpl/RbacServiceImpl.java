package com.kptl.serviceimpl;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.kptl.entity.RbacMaster;
import com.kptl.entity.RoleMaster;
import com.kptl.entity.UseCases;
import com.kptl.exception.BadRequestException;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.mapper.RoleMasterMapper;
import com.kptl.repository.RbacRepository;
import com.kptl.repository.RoleMasterRepository;
import com.kptl.repository.UsecaseRepository;
import com.kptl.request.dto.RoleUsecasesRequestDto;
import com.kptl.request.dto.UpdateRoleUsecasesRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.response.dto.RoleDropdownResponseDto;
import com.kptl.response.dto.RoleUsecasesResponseDto;
import com.kptl.service.RbacService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class RbacServiceImpl implements RbacService{
	
	private final RoleMasterRepository roleMasterRepository;
	
	private final UsecaseRepository usecaseRepository;
	
	private final RbacRepository rbacRepository;
	
	private final RoleMasterMapper roleMasterMapper;

	@Override
	@Transactional
	public ResponseEntity<ApiResponseDto> addRoleUsecase(
	        HttpServletRequest request,
	        RoleUsecasesRequestDto roleUsecasesRequestDto) {

	    log.info("RbacServiceImpl: addRoleUsecase called");
	    if (roleMasterRepository.findByRoleName(
	            roleUsecasesRequestDto.getRoleName().trim()).isPresent()) {
	    	log.warn("Role already exists with roleName: "+roleUsecasesRequestDto.getRoleName());
	        throw new BadRequestException(
	        		
	                "Role already exists: "
	                        + roleUsecasesRequestDto.getRoleName());
	    }

	    RoleMaster roleMaster = RoleMaster.builder()
	            .roleName(roleUsecasesRequestDto.getRoleName().trim())
	            .build();

	    RoleMaster savedRole = roleMasterRepository.save(roleMaster);
	    log.info("RbacServiceImpl: addRoleUsecase role saved");
	    List<RbacMaster> rbacMasters =
	            roleUsecasesRequestDto.getUseCases()
	                    .stream()
	                    .map(dto -> {

	                        UseCases useCase = usecaseRepository
	                                .findById(dto.getUseCaseId())
	                                .orElseThrow(() ->
	                                        new BadRequestException(
	                                                "Usecase not found: "
	                                                        + dto.getUseCaseId()));

	                        return RbacMaster.builder()
	                                .roleMaster(savedRole)
	                                .usecases(useCase)
	                                .readAccess(dto.getReadAccess())
	                                .writeAccess(dto.getWriteAccess())
	                                .editAccess(dto.getEditAccess())
	                                .deleteAccess(dto.getDeleteAccess())
	                                .build();
	                    })
	                    .toList();

	    List<RbacMaster> savedRbac =
	    		rbacRepository.saveAll(rbacMasters);

	    ApiResponseDto response = ApiResponseDto.builder()
	            .success(true)
	            .message("Role and usecase permissions added successfully.")
	            .data(savedRbac)
	            .build();

	    return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@Override
	@Transactional()
	public ResponseEntity<ApiResponseDto> getRoleUsecase(Long roleId) {

	    List<UseCases> allUsecases = usecaseRepository.findAll().stream()
	            .sorted(Comparator.comparing(
	                    uc -> uc.getUseCases() != null ? uc.getUseCases().toLowerCase() : ""))
	            .toList();

	    List<RoleMaster> roles;
	    if (roleId != null) {
	        RoleMaster role = roleMasterRepository.findById(roleId)
	                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + roleId));
	        roles = List.of(role);
	    } else {
	        roles = roleMasterRepository.findAll();
	    }

	    List<RoleUsecasesResponseDto> responseList = roles.stream()
	            .map(role -> {
	                Map<Long, RbacMaster> assignedByUsecaseId = rbacRepository
	                        .findByRoleMasterRoleId(role.getRoleId())
	                        .stream()
	                        .filter(r -> r.getUsecases() != null && r.getUsecases().getUseCaseId() != null)
	                        .collect(Collectors.toMap(
	                                r -> r.getUsecases().getUseCaseId(),
	                                r -> r,
	                                (a, b) -> a));

	                List<RoleUsecasesResponseDto.UsecaseAccessDto> useCases = allUsecases.stream()
	                        .map(uc -> {
	                            RoleUsecasesResponseDto.UsecaseAccessDto dto =
	                                    new RoleUsecasesResponseDto.UsecaseAccessDto();
	                            dto.setUseCaseId(uc.getUseCaseId());
	                            dto.setUseCases(uc.getUseCases());

	                            RbacMaster assigned = assignedByUsecaseId.get(uc.getUseCaseId());
	                            if (assigned != null) {
	                                dto.setRbacId(assigned.getRbacId());
	                                dto.setReadAccess(assigned.getReadAccess() != null ? assigned.getReadAccess() : "N");
	                                dto.setWriteAccess(assigned.getWriteAccess() != null ? assigned.getWriteAccess() : "N");
	                                dto.setEditAccess(assigned.getEditAccess() != null ? assigned.getEditAccess() : "N");
	                                dto.setDeleteAccess(assigned.getDeleteAccess() != null ? assigned.getDeleteAccess() : "N");
	                            } else {
	                                dto.setReadAccess("N");
	                                dto.setWriteAccess("N");
	                                dto.setEditAccess("N");
	                                dto.setDeleteAccess("N");
	                            }
	                            return dto;
	                        })
	                        .toList();

	                RoleUsecasesResponseDto response = new RoleUsecasesResponseDto();
	                response.setRoleId(role.getRoleId());
	                response.setRole(role.getRoleName());
	                response.setUseCases(useCases);
	                return response;
	            })
	            .toList();

	    ApiResponseDto apiResponse = ApiResponseDto.builder()
	            .success(true)
	            .message("Role usecases fetched successfully.")
	            .data(responseList)
	            .build();

	    return ResponseEntity.ok(apiResponse);
	}

	@Override
	@Transactional
	public ResponseEntity<ApiResponseDto> updateRoleUsecase(
			HttpServletRequest request,
			UpdateRoleUsecasesRequestDto updateRoleUsecasesRequestDto) {
		log.info("RbacServiceImpl: updateRoleUsecase called");

		if (updateRoleUsecasesRequestDto == null || updateRoleUsecasesRequestDto.getRoleId() == null) {
			throw new BadRequestException("roleId is required");
		}

		RoleMaster roleMaster = roleMasterRepository.findById(updateRoleUsecasesRequestDto.getRoleId())
				.orElseThrow(() -> new ResourceNotFoundException(
						"Role not found with id: " + updateRoleUsecasesRequestDto.getRoleId()));

		String incomingRoleName = updateRoleUsecasesRequestDto.getRoleName();
		if (incomingRoleName != null && !incomingRoleName.trim().isEmpty()
				&& !incomingRoleName.trim().equals(roleMaster.getRoleName())) {
			roleMaster.setRoleName(incomingRoleName.trim());
			roleMasterRepository.save(roleMaster);
		}
		
		List<RbacMaster> existingList = rbacRepository.findByRoleMasterRoleId(roleMaster.getRoleId());
		Map<Long, RbacMaster> existingByUsecaseId = existingList.stream()
				.filter(r -> r.getUsecases() != null && r.getUsecases().getUseCaseId() != null)
				.collect(Collectors.toMap(r -> r.getUsecases().getUseCaseId(), r -> r, (a, b) -> a));

		List<RoleUsecasesRequestDto.UsecaseAccessDto> incomingDtos = updateRoleUsecasesRequestDto.getUseCases() != null
				? updateRoleUsecasesRequestDto.getUseCases()
				: List.of();

		Set<Long> incomingUsecaseIds = incomingDtos.stream()
				.map(RoleUsecasesRequestDto.UsecaseAccessDto::getUseCaseId)
				.filter(java.util.Objects::nonNull)
				.collect(Collectors.toSet());

		List<RbacMaster> toDelete = existingList.stream()
				.filter(r -> r.getUsecases() == null || !incomingUsecaseIds.contains(r.getUsecases().getUseCaseId()))
				.toList();
		if (!toDelete.isEmpty()) {
			rbacRepository.deleteAll(toDelete);
			log.info("Deleted {} removed usecase mappings for role {}", toDelete.size(), roleMaster.getRoleName());
		}

		List<RbacMaster> toSave = incomingDtos.stream()
				.map(dto -> {
					RbacMaster rbac = existingByUsecaseId.get(dto.getUseCaseId());
					if (rbac != null) {
						rbac.setReadAccess(dto.getReadAccess());
						rbac.setWriteAccess(dto.getWriteAccess());
						rbac.setEditAccess(dto.getEditAccess());
						rbac.setDeleteAccess(dto.getDeleteAccess());
						return rbac;
					}
					UseCases useCase = usecaseRepository.findById(dto.getUseCaseId())
							.orElseThrow(() -> new BadRequestException(
									"Usecase not found: " + dto.getUseCaseId()));
					return RbacMaster.builder()
							.roleMaster(roleMaster)
							.usecases(useCase)
							.readAccess(dto.getReadAccess())
							.writeAccess(dto.getWriteAccess())
							.editAccess(dto.getEditAccess())
							.deleteAccess(dto.getDeleteAccess())
							.build();
				})
				.toList();

		List<RbacMaster> savedRbac = rbacRepository.saveAll(toSave);

		return ResponseEntity.ok(ApiResponseDto.builder()
				.success(true)
				.message("Role usecases updated successfully.")
				.build());
	}

	@Override
	public ResponseEntity<ApiResponseDto> getRoleList() {

	    List<RoleMaster> roleMasterList = roleMasterRepository.findAll();

	    List<RoleDropdownResponseDto> roleList =
	            roleMasterMapper.toRoleDropdownList(roleMasterList);
	    
	    ApiResponseDto response= ApiResponseDto.builder()
	    		.success(true)
	    		.data(roleList)
	    		.message("Role list fetched successfully")
	    		.build();

	    return ResponseEntity.status(HttpStatus.OK).body(response);
	}

}
