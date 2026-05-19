package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "operation_logs")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OperationLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "employee_id") private Long employeeId;
    @Column(length = 20) private String category;
    @Column(length = 200) private String module;
    @Column(length = 100) private String action;
    @Column(columnDefinition = "TEXT") private String detail;
    @Column(name = "target_type", length = 50) private String targetType;
    @Column(name = "target_id") private Long targetId;
    @Column(length = 50) private String ip;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @Transient private String realName;
    @PrePersist protected void onCreate() { createdAt = LocalDateTime.now(); }
}
