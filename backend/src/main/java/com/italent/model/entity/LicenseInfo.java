package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "license_info")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LicenseInfo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 50) private String edition;
    @Column(name = "total_licenses") private Integer totalLicenses;
    @Column(name = "used_licenses") private Integer usedLicenses;
    @Column(name = "remaining_licenses") private Integer remainingLicenses;
    @Column(name = "expire_date", length = 20) private String expireDate;
    @Column(length = 20) private String status;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
