package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "integration_tasks")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class IntegrationTask {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "employee_id") private Long employeeId;
    @Column(length = 200) private String taskName;
    @Column(length = 500) private String description;
    @Column(length = 20) private String status;
    @Column(length = 20) private String category;
    private LocalDate dueDate;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @Transient private String realName;
    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); if(status==null||status.isBlank())status="待完成"; }
}
