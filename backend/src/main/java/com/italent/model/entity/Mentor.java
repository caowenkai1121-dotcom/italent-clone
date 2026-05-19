package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mentors")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Mentor {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "employee_id") private Long employeeId;
    @NotBlank
    @Column(length = 50) private String name;
    @Column(length = 100) private String department;
    @Column(length = 100) private String position;
    @Column(name = "start_date", length = 20) private String startDate;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
