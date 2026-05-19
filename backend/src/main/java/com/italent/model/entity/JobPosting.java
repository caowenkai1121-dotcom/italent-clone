package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_postings")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class JobPosting {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    @Column(length = 100) private String title;
    @Column(name = "department_name", length = 100) private String departmentName;
    @Column(name = "position_type", length = 50) private String positionType;
    private Integer headcount;
    @Column(length = 50) private String salary;
    @Column(length = 100) private String location;
    @Column(length = 20) private String status;
    @Column(length = 20) private String urgency;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(columnDefinition = "TEXT") private String requirements;
    @Column(name = "publish_date", length = 50) private String publishDate;
    @Column(length = 50) private String deadline;
    @Column(length = 50) private String owner;
    @Column(name = "employee_id") private Long employeeId;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) { createdAt = LocalDateTime.now(); } }
}
