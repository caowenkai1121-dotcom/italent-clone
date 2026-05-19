package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "referral_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReferralRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String referrerName;
    private String candidateName;
    private String position;
    private String referralDate;
    private String interviewStatus;
    private String offerStatus;
    private Double bonusAmount;
    private String bonusStatus;
    private Integer points;
    @Column(name = "employee_id") private Long employeeId;
    private String createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
