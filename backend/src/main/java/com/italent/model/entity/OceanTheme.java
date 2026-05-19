package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ocean_themes")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OceanTheme {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    @Column(length = 100) private String name;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(name = "theme_type", length = 50) private String themeType;
    @Column(length = 20) private String primaryColor;
    @Column(length = 50) private String layout;
    private Boolean isDefault;
    @Column(length = 50) private String status;
    @Column(length = 100) private String creator;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
