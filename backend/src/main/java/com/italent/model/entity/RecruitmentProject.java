package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "recruitment_projects")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecruitmentProject {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    @Column(length = 100) private String name;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(name = "project_type", length = 50) private String projectType;
    @Column(name = "start_date", length = 50) private String startDate;
    @Column(name = "end_date", length = 50) private String endDate;
    @Column(length = 20) private String status;
    @Column(length = 50) private String owner;
    @Column(name = "target_count") private Integer targetCount;
    @Column(name = "current_count") private Integer currentCount;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) { createdAt = LocalDateTime.now(); } }
}
