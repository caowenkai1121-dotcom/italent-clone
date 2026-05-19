package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "approval_items")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ApprovalItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 50) private String type;
    @Column(length = 20) private String status;
    @NotBlank
    @Column(length = 200) private String title;
    @Column(length = 50) private String applicant;
    @Column(length = 50) private String dept;
    @Column(length = 20) private String time;
    @Column(length = 20) private String urgency;
    @Column(name = "employee_id") private Long employeeId;
}
