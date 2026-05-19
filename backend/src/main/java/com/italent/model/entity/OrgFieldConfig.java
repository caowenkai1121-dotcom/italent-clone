package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "org_field_configs")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrgFieldConfig {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String fieldName;
    private String fieldType;
    private String fieldGroup;
    private boolean required;
    private boolean enabled;
    private int sortOrder;
}
