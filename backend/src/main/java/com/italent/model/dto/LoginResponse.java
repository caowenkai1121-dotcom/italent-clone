package com.italent.model.dto;

public record LoginResponse(String token, String username, Long expiresIn) {}
