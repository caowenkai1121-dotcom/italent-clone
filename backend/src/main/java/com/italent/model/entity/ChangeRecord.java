package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "change_records")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ChangeRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long headcountPlanId;
    
    @Column(length = 100)
    private String department;

    @Column(name = "change_type", length = 50)
    private String changeType;

    @Column(name = "before_value")
    private Integer beforeValue;

    @Column(name = "after_value")
    private Integer afterValue;

    @Column(name = "change_date", length = 50)
    private String changeDate;

    @Column(length = 100)
    private String operator;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
