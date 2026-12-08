package com.expensesplitter.service;

import com.expensesplitter.entity.Group;
import com.expensesplitter.entity.GroupMember;
import com.expensesplitter.repository.GroupMemberRepository;
import com.expensesplitter.repository.GroupRepository;
import com.expensesplitter.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * GroupService - handles group creation, joining via invite code, and viewing members.
 */
@Service
@Transactional
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserRepository userRepository;

    public GroupService(GroupRepository groupRepository,
                        GroupMemberRepository groupMemberRepository,
                        UserRepository userRepository) {
        this.groupRepository = groupRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create a new group with a unique invite code.
     */
    public Group createGroup(String name, String description, Long createdBy) {
        // Verify the creator exists
        userRepository.findById(createdBy)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + createdBy));

        // Generate a unique 8-character invite code
        String inviteCode = UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Group group = new Group(name, description, inviteCode, createdBy);
        Group savedGroup = groupRepository.save(group);

        // Add the creator as the first member of the group
        GroupMember creatorMember = new GroupMember(savedGroup.getId(), createdBy);
        groupMemberRepository.save(creatorMember);

        return savedGroup;
    }

    /**
     * Join a group using an invite code.
     */
    public Group joinGroup(String inviteCode, Long userId) {
        // Find group by invite code
        Group group = groupRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Invalid invite code: " + inviteCode));

        // Verify user exists
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        // Check if user is already a member
        if (groupMemberRepository.existsByGroupIdAndUserId(group.getId(), userId)) {
            throw new RuntimeException("You are already a member of this group");
        }

        // Add user as member
        GroupMember member = new GroupMember(group.getId(), userId);
        groupMemberRepository.save(member);

        return group;
    }

    /**
     * Get all groups a user is a member of.
     */
    public List<Group> getUserGroups(Long userId) {
        return groupRepository.findGroupsByMember(userId);
    }

    /**
     * Get all members of a group.
     */
    public List<GroupMember> getGroupMembers(Long groupId) {
        // Verify group exists
        groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with id: " + groupId));

        return groupMemberRepository.findByGroupId(groupId);
    }

    /**
     * Get group by ID.
     */
    public Group getGroupById(Long groupId) {
        return groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with id: " + groupId));
    }
}
