package com.kptl.request.dto;

import lombok.Data;

@Data
public class RegisterRequestDto {

	private String firstName;
	private String lastName;
	private String username;
	private String email;
	private String password;
	private String contact;
	private Long roleId;
}
