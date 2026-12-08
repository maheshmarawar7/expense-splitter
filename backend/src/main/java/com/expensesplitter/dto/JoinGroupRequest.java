package com.expensesplitter.dto;

/**
 * JoinGroupRequest - DTO for joining a group via invite code.
 */
public class JoinGroupRequest {

    private String inviteCode;
    private Long userId;

    public JoinGroupRequest() {}

    public JoinGroupRequest(String inviteCode, Long userId) {
        this.inviteCode = inviteCode;
        this.userId = userId;
    }

    public String getInviteCode() {
        return inviteCode;
    }

    public void setInviteCode(String inviteCode) {
        this.inviteCode = inviteCode;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
