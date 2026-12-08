package com.expensesplitter.repository;

import com.expensesplitter.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

/**
 * UserRepository - handles database operations for User entity.
 *
 * JpaRepository<User, Long> means:
 * - Entity type: User
 * - Primary key type: Long
 *
 * Spring automatically provides methods like: save(), findById(), findAll(), delete(), existsById(), etc.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Find user by username (used during login)
    Optional<User> findByUsername(String username);

    // Find user by email
    Optional<User> findByEmail(String email);

    // Check if a user with this username exists
    boolean existsByUsername(String username);

    // Check if a user with this email exists
    boolean existsByEmail(String email);
}
