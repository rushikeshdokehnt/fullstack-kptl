package com.kptl.request.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddGangDto {

	private UUID vendorId;
	private String gangName;
	private String gangCode;
	private String skillType;
	private String leaderName;
	private String leaderPhone;
	private Integer memberCount;
	private String status;
}
