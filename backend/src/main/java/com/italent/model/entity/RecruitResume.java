package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "recruit_resumes")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecruitResume {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "candidate_name", length = 50) private String candidateName;
    @Column(length = 10) private String gender;
    @Column(length = 20) private String education;
    @Column(name = "apply_position", length = 100) private String applyPosition;
    @Column(length = 20) private String status;
    @Column(length = 20) private String source;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); if(status==null||status.isBlank())status="新简历"; }
}
