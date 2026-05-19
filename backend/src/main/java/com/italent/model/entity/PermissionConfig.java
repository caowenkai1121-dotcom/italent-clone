package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "permission_configs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PermissionConfig {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "config_key", nullable = false)
    private String configKey;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    private boolean visible;

    private boolean editable;

    @Column(name = "role_name", nullable = false)
    private String roleName;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
