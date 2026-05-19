package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "headcount_plans")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HeadcountPlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "org_name", length = 100)
    private String orgName;

    private Integer approved;

    private Integer filled;

    private Integer vacant;

    private Integer budgeted;

    @Column(name = "`year`")
    private Integer year;

    @Column(length = 20)
    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
