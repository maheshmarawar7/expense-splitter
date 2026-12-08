package com.expensesplitter.dto;

/**
 * GroupRequest - DTO for creating a group.
 */
public class GroupRequest {

    private String name;
    private String description;
    private Long createdBy;

    public GroupRequest() {}

    public GroupRequest(String name, String description, Long createdBy) {
        this.name = name;
        this.description = description;
        this.createdBy = createdBy;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Long createdBy) {
        this.createdBy = createdBy;
    }
}
