package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "campus_jobs")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CampusJob {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    private String title;
    private String department;
    private String location;
    private Integer quota;
    private Integer applicants;
    private String status;
    private String createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = java.time.LocalDate.now().toString(); }
}
