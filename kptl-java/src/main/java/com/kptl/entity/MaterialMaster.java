package com.kptl.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "material_master")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaterialMaster extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "material_id")
    private UUID materialId;

    @Column(name = "short_code", nullable = false, length = 50)
    private String shortCode;

    @Column(name = "sap_material_code", nullable = false, unique = true, length = 50)
    private String sapMaterialCode;

    @Column(name = "material_description", length = 255)
    private String materialDescription;

    @Column(name = "uom", length = 20)
    private String uom;

    @Column(name = "material_group", length = 30)
    private String materialGroup;
}
