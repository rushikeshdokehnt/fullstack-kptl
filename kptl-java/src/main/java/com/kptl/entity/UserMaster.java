package com.kptl.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "user_master")
@Setter
@Getter
@RequiredArgsConstructor
public class UserMaster extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = true)
    private String password;
    
    @Column(name = "google_id", unique = true)
    private String googleId;

    private String contact;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "status", length = 30)
    private String status = "ACTIVE";
}
