package com.kptl.entity;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "crossing_details")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CrossingDetails extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "crossing_id")
    private UUID crossingId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectMaster projectMaster;

    @Column(name = "sl_no")
    private Integer slNo;

    @Column(name = "line_name", length = 255)
    private String lineName;

    @Column(name = "ap_number", length = 50)
    private String apNumber;

    @Column(name = "span", length = 100)
    private String span;

    @Column(name = "proposal_status", length = 100)
    private String proposalStatus;

    @Column(name = "pgcil_submission_status", length = 100)
    private String pgcilSubmissionStatus;

    @Column(name = "pgcil_submission_date")
    private LocalDate pgcilSubmissionDate;

    @Column(name = "joint_inspection_status", length = 100)
    private String jointInspectionStatus;

    @Column(name = "joint_inspection_date")
    private LocalDate jointInspectionDate;

    @Column(name = "remarks", columnDefinition = "TEXT")
    private String remarks;
}
