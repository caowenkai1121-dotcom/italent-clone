package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "domain_mappings")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DomainMapping {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 255) private String domain;
    @Column(name = "target_url", length = 500) private String targetUrl;
    @Column(length = 10) private String protocol;
    private Integer port;
    @Column(length = 50) private String environment;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(length = 50) private String status;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
