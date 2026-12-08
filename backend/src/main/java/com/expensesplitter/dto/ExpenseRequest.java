package com.expensesplitter.dto;

import java.math.BigDecimal;

/**
 * ExpenseRequest - DTO for adding/updating an expense.
 */
public class ExpenseRequest {

    private Long groupId;
    private String description;
    private BigDecimal amount;
    private Long paidBy;

    public ExpenseRequest() {}

    public ExpenseRequest(Long groupId, String description, BigDecimal amount, Long paidBy) {
        this.groupId = groupId;
        this.description = description;
        this.amount = amount;
        this.paidBy = paidBy;
    }

    public Long getGroupId() {
        return groupId;
    }

    public void setGroupId(Long groupId) {
        this.groupId = groupId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public Long getPaidBy() {
        return paidBy;
    }

    public void setPaidBy(Long paidBy) {
        this.paidBy = paidBy;
    }
}
