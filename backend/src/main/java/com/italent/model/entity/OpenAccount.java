package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "open_accounts")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OpenAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String platform;
    private String account;
    private String bindTime;
    private String status;

    public OpenAccount(String platform, String account, String bindTime, String status) {
        this.platform = platform;
        this.account = account;
        this.bindTime = bindTime;
        this.status = status;
    }
}
