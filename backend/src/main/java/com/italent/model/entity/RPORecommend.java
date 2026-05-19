package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "rpo_recommends")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RPORecommend {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "candidate_name", length = 50) private String candidateName;
    @Column(name = "position_name", length = 100) private String positionName;
    @Column(name = "rpo_firm", length = 100) private String rpoFirm;
    @Column(name = "contact_person", length = 50) private String contactPerson;
    @Column(name = "recommend_date", length = 50) private String recommendDate;
    @Column(length = 20) private String status;
    @Column(name = "batch_name", length = 100) private String batchName;
    @Column(name = "expected_salary", length = 50) private String expectedSalary;
    @Column(length = 50) private String education;
    @Column(length = 20) private String phone;
    @Column(columnDefinition = "TEXT") private String evaluation;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) { createdAt = LocalDateTime.now(); } }
}
