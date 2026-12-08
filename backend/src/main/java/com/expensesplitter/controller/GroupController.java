package com.expensesplitter.controller;

import com.expensesplitter.dto.ApiResponse;
import com.expensesplitter.dto.GroupRequest;
import com.expensesplitter.dto.JoinGroupRequest;
import com.expensesplitter.entity.Group;
import com.expensesplitter.entity.GroupMember;
import com.expensesplitter.entity.User;
import com.expensesplitter.service.GroupService;
import com.expensesplitter.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * GroupController - handles group-related REST APIs.
 *
 * Endpoints:
 *   POST   /api/groups                    - Create a new group
 *   POST   /api/groups/join               - Join a group using invite code
 *   GET    /api/groups/user/{userId}      - Get all groups for a user
 *   GET    /api/groups/{groupId}/members  - Get members of a group
 *   GET    /api/groups/{groupId}          - Get group details by ID
 *
 * All endpoints require JWT authentication (except none here - all protected).
 */
@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/groups")
public class GroupController {

    private final GroupService groupService;
    private final UserService userService;

    public GroupController(GroupService groupService, UserService userService) {
        this.groupService = groupService;
        this.userService = userService;
    }

    /**
     * Create a new group.
     * Request body: { "name": "Roommates", "description": "Flat expenses", "createdBy": 1 }
     */
    @PostMapping
    public ResponseEntity<?> createGroup(@RequestBody GroupRequest request) {
        try {
            Group group = groupService.createGroup(
                    request.getName(),
                    request.getDescription(),
                    request.getCreatedBy()
            );
            return ResponseEntity.ok(ApiResponse.success("Group created successfully", group));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Join a group using invite code.
     * Request body: { "inviteCode": "ABCD1234", "userId": 1 }
     */
    @PostMapping("/join")
    public ResponseEntity<?> joinGroup(@RequestBody JoinGroupRequest request) {
        try {
            Group group = groupService.joinGroup(request.getInviteCode(), request.getUserId());
            return ResponseEntity.ok(ApiResponse.success("Joined group successfully", group));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get all groups a user is a member of.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserGroups(@PathVariable Long userId) {
        try {
            List<Group> groups = groupService.getUserGroups(userId);
            return ResponseEntity.ok(ApiResponse.success("Groups fetched successfully", groups));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get all members of a group.
     */
    @GetMapping("/{groupId}/members")
    public ResponseEntity<?> getGroupMembers(@PathVariable Long groupId) {
        try {
            List<GroupMember> members = groupService.getGroupMembers(groupId);
            return ResponseEntity.ok(ApiResponse.success("Members fetched successfully", members));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get group details by ID.
     */
    @GetMapping("/{groupId}")
    public ResponseEntity<?> getGroupById(@PathVariable Long groupId) {
        try {
            Group group = groupService.getGroupById(groupId);
            return ResponseEntity.ok(ApiResponse.success("Group fetched successfully", group));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
