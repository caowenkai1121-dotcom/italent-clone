package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sign_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SignRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Column(name = "document_name", length = 200)
    private String documentName;

    @Column(name = "document_type", length = 50)
    private String documentType;

    @Column(length = 100)
    private String initiator;
    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(length = 20)
    private String status;

    @Column(name = "sign_date")
    private LocalDate signDate;

    @Column(name = "expire_date")
    private LocalDate expireDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Transient
    private String realName;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null || status.isBlank()) status = "待签署";
    }
}
