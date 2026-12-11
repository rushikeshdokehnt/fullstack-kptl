package com.kptl.request.dto;

import java.util.List;
import lombok.Data;


@Data
public class RoleUsecasesRequestDto {

	private String roleName;

    private List<UsecaseAccessDto> useCases;

    @Data
    public static class UsecaseAccessDto {

        private Long useCaseId;

        private String readAccess;

        private String writeAccess;

        private String editAccess;

        private String deleteAccess;
    }
	
	
}
