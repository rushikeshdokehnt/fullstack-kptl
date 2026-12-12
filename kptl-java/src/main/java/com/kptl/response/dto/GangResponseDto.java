package com.kptl.response.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GangResponseDto {

	private UUID gangId;
	private UUID vendorId;
	private String vendorName;
	private String gangName;
	private String gangCode;
	private String skillType;
	private String leaderName;
	private String leaderPhone;
	private Integer memberCount;
	private String status;
}
