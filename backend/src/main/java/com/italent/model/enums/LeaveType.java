package com.italent.model.enums;

public enum LeaveType {
    ANNUAL("年假"), PERSONAL("事假"), SICK("病假"), MARRIAGE("婚假"), MATERNITY("产假");

    private final String label;
    LeaveType(String label) { this.label = label; }
    public String getLabel() { return label; }
}
