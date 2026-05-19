package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "transfer_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransferRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id")
    private Long employeeId;

    @Column(name = "employee_name", length = 50)
    private String employeeName;

    @Column(length = 50)
    private String nickname;

    @Column(name = "from_dept", length = 100)
    private String fromDept;

    @Column(name = "to_dept", length = 100)
    private String toDept;

    @Column(name = "from_position", length = 100)
    private String fromPosition;

    @Column(name = "to_position", length = 100)
    private String toPosition;

    @Column(name = "transfer_date", length = 20)
    private String transferDate;

    @Column(length = 20)
    private String type;

    @Column(length = 20)
    private String status;

    @Column(length = 500)
    private String reason;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
