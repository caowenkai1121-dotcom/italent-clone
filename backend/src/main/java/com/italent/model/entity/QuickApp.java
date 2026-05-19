package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quick_apps")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuickApp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    @NotBlank
    private String name;
    @Column(length = 20)
    private String color;
    @Column(length = 50)
    private String icon;
    @Column(length = 100)
    private String url;
    @Column(length = 20)
    private String category;
    @Column(name = "sort_order")
    private Integer sortOrder;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }
}
