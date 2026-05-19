package com.italent.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "notification_settings")
public class NotificationSetting {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String label;
    private String description;
    private Boolean emailEnabled;
    private Boolean smsEnabled;
    private Boolean appEnabled;

    public NotificationSetting() {}

    public NotificationSetting(String label, String description, Boolean emailEnabled, Boolean smsEnabled, Boolean appEnabled) {
        this.label = label; this.description = description;
        this.emailEnabled = emailEnabled; this.smsEnabled = smsEnabled;
        this.appEnabled = appEnabled;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Boolean getEmailEnabled() { return emailEnabled; }
    public void setEmailEnabled(Boolean emailEnabled) { this.emailEnabled = emailEnabled; }
    public Boolean getSmsEnabled() { return smsEnabled; }
    public void setSmsEnabled(Boolean smsEnabled) { this.smsEnabled = smsEnabled; }
    public Boolean getAppEnabled() { return appEnabled; }
    public void setAppEnabled(Boolean appEnabled) { this.appEnabled = appEnabled; }
}
