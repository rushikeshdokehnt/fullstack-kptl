package com.kptl.serviceimpl;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.apache.logging.log4j.CloseableThreadContext.Instance;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.kptl.request.dto.LoginRequest;
import com.kptl.request.dto.RegisterRequestDto;
import com.kptl.response.dto.ApiResponseDto;
import com.kptl.entity.RoleMaster;
import com.kptl.entity.UserMaster;
import com.kptl.entity.UserRole;
import com.kptl.exception.InvalidCredentialsException;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.jwt.security.JwtService;
import com.kptl.mapper.UserMasterMapper;
import com.kptl.repository.RoleMasterRepository;
import com.kptl.repository.UserMasterRepository;
import com.kptl.repository.UserRoleRepository;
import com.kptl.service.AuthService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService{

	private final UserMasterRepository userMasterRepository;
	
	private final UserMasterMapper userMasterMapper;
	
	private final PasswordEncoder passwordEncoder;
	
	private final RoleMasterRepository roleMasterRepository;
	
	private final UserRoleRepository userRoleRepository; 
	
	private final JwtService jwtService;
	
	
	
	@Override
	public ResponseEntity<ApiResponseDto> register(RegisterRequestDto req) {
		
		UserMaster userMaster = userMasterMapper.toEntity(req);
		userMaster.setPassword(passwordEncoder.encode(req.getPassword()));
		userMaster.setCreatedDate(Instant.now());
		userMaster.setStatus("ACTIVE");
		
		UserMaster savedUserMaster = userMasterRepository.save(userMaster);
		
		RoleMaster roleMaster = roleMasterRepository.findByRoleId(req.getRoleId()).orElseThrow(()-> new ResourceNotFoundException("Role not exists"));
		
		UserRole userRole=UserRole.builder()
				.userMaster(savedUserMaster)
				.roleMaster(roleMaster)
				.build();
		
		userRoleRepository.save(userRole);
		
		ApiResponseDto response = ApiResponseDto.builder()
				.success(true)
				.message("User register successfull")
				.build();

	    return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@Override
	public ResponseEntity<ApiResponseDto> login(LoginRequest req) {
		log.info("[AuthServiceImpl] login called");

		UserMaster user = userMasterRepository.findByEmail(req.getEmail())
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));


		if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {

			throw new InvalidCredentialsException("Invalid email or password");
		}

		UserRole userRole = userRoleRepository.findByUserMasterUserId(user.getUserId()).orElseThrow(()-> new ResourceNotFoundException("Role not assigned for user"));

		String token = jwtService.generateToken(userRole);

		Map<String, Object> data = new HashMap<>();

		data.put("success", true);
		data.put("message", "Login successful");
		data.put("token", token);
		data.put("firstName", user.getFirstName());
		data.put("lastName", user.getLastName());
		data.put("username", user.getUsername());
		data.put("userId", user.getUserId());
		data.put("email", user.getEmail());
		data.put("role", userRole.getRoleMaster().getRoleName());
		data.put("roleId", userRole.getRoleMaster().getRoleId());

		ApiResponseDto response = new ApiResponseDto();
	    response.setSuccess(true);
	    response.setMessage("Login successful");
	    response.setData(data);

	    return ResponseEntity.ok(response);
	}

}
