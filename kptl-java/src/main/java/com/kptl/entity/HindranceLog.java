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
@Table(name = "hindrance_log")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HindranceLog extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "hindrance_id")
    private UUID hindranceId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectMaster projectMaster;

    @Column(name = "ticket_id", length = 50)
    private String ticketId;

    @Column(name = "region", length = 50)
    private String region;

    @Column(name = "pur_doc", length = 50)
    private String purDoc;

    @Column(name = "wbs_element", length = 100)
    private String wbsElement;

    @Column(name = "location", length = 100)
    private String location;

    @Column(name = "hindrance_category", length = 150)
    private String hindranceCategory;

    @Column(name = "hindrance_sub_category", length = 150)
    private String hindranceSubCategory;

    @Column(name = "affected_milestone", length = 100)
    private String affectedMilestone;

    @Column(name = "duration_days")
    private Integer durationDays;

    @Column(name = "status", length = 100)
    private String status;

    @Column(name = "owner", length = 150)
    private String owner;

    @Column(name = "responder", length = 150)
    private String responder;

    @Column(name = "hindrance_date")
    private LocalDate hindranceDate;

    @Column(name = "nature", columnDefinition = "TEXT")
    private String nature;

    @Column(name = "remarks_approver", columnDefinition = "TEXT")
    private String remarksApprover;

    @Column(name = "remarks_powergrid", columnDefinition = "TEXT")
    private String remarksPowergrid;
}
