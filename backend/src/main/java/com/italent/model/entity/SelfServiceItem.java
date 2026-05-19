package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "self_service_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SelfServiceItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    @NotBlank
    private String name;
    @Column(length = 500)
    private String description;
    @Column(length = 50)
    private String category;
    @Column(length = 20)
    private String icon;
    @Column(length = 100)
    private String url;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }
}
