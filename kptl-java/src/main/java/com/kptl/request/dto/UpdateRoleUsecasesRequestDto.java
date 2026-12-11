package com.kptl.request.dto;

import java.util.List;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRoleUsecasesRequestDto {

    @NotNull(message = "roleId is required")
    private Long roleId;

    private String roleName;

    private List<RoleUsecasesRequestDto.UsecaseAccessDto> useCases;
}
