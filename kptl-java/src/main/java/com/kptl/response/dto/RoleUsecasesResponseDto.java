package com.kptl.response.dto;

import java.util.List;

import lombok.Data;

@Data
public class RoleUsecasesResponseDto {

    private Long roleId;
    private String role;

    private List<UsecaseAccessDto> useCases;

    @Data
    public static class UsecaseAccessDto {

        private Long rbacId;
        private Long useCaseId;
        private String useCases;

        private String readAccess;
        private String writeAccess;
        private String editAccess;
        private String deleteAccess;
    }
}


