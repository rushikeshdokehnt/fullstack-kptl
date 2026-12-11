package com.kptl.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name="user_role")
public class UserRole {

	@Id
	@GeneratedValue(strategy =GenerationType.IDENTITY )
	private Long userRoleId;
	
	@ManyToOne
	@JoinColumn(name="userId")
	private UserMaster userMaster;
	
	@ManyToOne
	@JoinColumn(name="roleId")
	private RoleMaster roleMaster;
}
