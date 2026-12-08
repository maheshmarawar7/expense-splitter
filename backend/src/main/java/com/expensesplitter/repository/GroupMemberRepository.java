package com.expensesplitter.repository;

import com.expensesplitter.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

/**
 * GroupMemberRepository - handles database operations for GroupMember entity.
 */
@Repository
public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {

    // Find membership by groupId and userId
    Optional<GroupMember> findByGroupIdAndUserId(Long groupId, Long userId);

    // Find all members of a group
    List<GroupMember> findByGroupId(Long groupId);

    // Find all groups a user is member of
    List<GroupMember> findByUserId(Long userId);

    // Check if user is already a member of a group
    boolean existsByGroupIdAndUserId(Long groupId, Long userId);
}
