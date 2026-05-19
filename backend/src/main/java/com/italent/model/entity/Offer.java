package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "offers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Offer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "candidate_name", length = 100)
    private String candidateName;

    @Column(length = 20)
    private String gender;

    @Column(length = 20)
    private String phone;

    @Column(length = 100)
    private String email;

    @Column(name = "position_name", length = 100)
    private String positionName;

    @Column(length = 100)
    private String department;

    @Column(length = 50)
    private String salary;

    @Column(name = "offer_date")
    private LocalDate offerDate;

    @Column(name = "expected_start_date")
    private LocalDate expectedStartDate;

    @Column(name = "actual_start_date")
    private LocalDate actualStartDate;

    @Column(length = 30)
    private String status;

    @Column(length = 100)
    private String approver;

    @Column(length = 500)
    private String remark;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
