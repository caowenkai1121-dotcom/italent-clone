package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "api_endpoints")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ApiEndpointEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    @Column(length = 100) private String name;
    @Column(length = 200) private String path;
    @Column(length = 10) private String method;
    @Column(length = 100) private String module;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(length = 20) private String version;
    @Column(length = 50) private String status;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
