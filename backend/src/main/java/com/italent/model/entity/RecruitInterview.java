package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "recruit_interviews")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecruitInterview {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "candidate_name", length = 50) private String candidateName;
    @Column(name = "position_name", length = 100) private String positionName;
    @Column(name = "interview_date") private LocalDate interviewDate;
    @Column(name = "interview_time") private LocalTime interviewTime;
    @Column(length = 50) private String interviewer;
    @Column(length = 20) private String status;
    @Column(length = 500) private String feedback;
    @Column(name = "employee_id") private Long employeeId;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); if(status==null||status.isBlank())status="待面试"; }
}
