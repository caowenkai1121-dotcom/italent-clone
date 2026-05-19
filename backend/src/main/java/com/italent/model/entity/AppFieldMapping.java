package com.italent.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "app_field_mappings")
public class AppFieldMapping {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String fieldName;
    private String targetField;
    private String systemName;
    private String syncMode;

    public AppFieldMapping() {}

    public AppFieldMapping(String fieldName, String targetField, String systemName, String syncMode) {
        this.fieldName = fieldName; this.targetField = targetField;
        this.systemName = systemName; this.syncMode = syncMode;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }
    public String getTargetField() { return targetField; }
    public void setTargetField(String targetField) { this.targetField = targetField; }
    public String getSystemName() { return systemName; }
    public void setSystemName(String systemName) { this.systemName = systemName; }
    public String getSyncMode() { return syncMode; }
    public void setSyncMode(String syncMode) { this.syncMode = syncMode; }
}
