package com.italent.model.enums;

public enum EmployeeStatus {
    ACTIVE("在职"), RESIGNED("离职"), PROBATION("试用期");

    private final String label;
    EmployeeStatus(String label) { this.label = label; }
    public String getLabel() { return label; }
}
