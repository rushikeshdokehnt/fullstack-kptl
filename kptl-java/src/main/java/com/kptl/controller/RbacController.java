package com.kptl.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.kptl.request.dto.RoleUsecasesRequestDto;
import com.kptl.request.dto.UpdateRoleUsecasesRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.service.RbacService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import static com.kptl.constant.ApiConstant.RBAC;

@RestController
@RequestMapping(RBAC)
@RequiredArgsConstructor
@Slf4j
public class RbacController {
	
	private final RbacService rbacService;

	@PostMapping("/add-role-usecase")
	public ResponseEntity<ApiResponseDto> addRoleUsecase(HttpServletRequest request,@RequestBody RoleUsecasesRequestDto roleUsecasesRequestDto){
		log.info("RbacController: addRoleUsecase api called "+roleUsecasesRequestDto.getRoleName());
		return rbacService.addRoleUsecase(request,roleUsecasesRequestDto);
	}
	
	@GetMapping({"/role-usecase", "/role-usecase/{roleId}"})
	public ResponseEntity<ApiResponseDto> getRoleUsecase(@PathVariable(required = false) Long roleId){
		log.info("RbacController: getRoleUsecase api called for roleId "+roleId);
		return rbacService.getRoleUsecase(roleId);
	}
	
	@GetMapping("/role-list")
	public ResponseEntity<ApiResponseDto> getRoleList(){
		log.info("RbacController: getRoleList api called");
		return rbacService.getRoleList();
	}
	
	@PutMapping("/update-role-usecase")
	public ResponseEntity<ApiResponseDto> updateRoleUsecase(HttpServletRequest request,@RequestBody UpdateRoleUsecasesRequestDto updateRoleUsecasesRequestDto){
		log.info("RbacController: updateRoleUsecase api called for roleId " + updateRoleUsecasesRequestDto.getRoleId());
		return rbacService.updateRoleUsecase(request, updateRoleUsecasesRequestDto);
	}
	
}
