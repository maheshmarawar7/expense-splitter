package com.expensesplitter.repository;

import com.expensesplitter.entity.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

/**
 * GroupRepository - handles database operations for Group entity.
 */
@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    // Find group by invite code (used when joining a group)
    Optional<Group> findByInviteCode(String inviteCode);

    // Find groups created by a specific user
    List<Group> findByCreatedBy(Long createdBy);

    // Custom query: find all groups where a user is a member
    @Query("SELECT g FROM Group g JOIN g.members m WHERE m.userId = ?1")
    List<Group> findGroupsByMember(Long userId);
}
