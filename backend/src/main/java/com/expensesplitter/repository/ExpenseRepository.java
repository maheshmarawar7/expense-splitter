package com.expensesplitter.repository;

import com.expensesplitter.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * ExpenseRepository - handles database operations for Expense entity.
 */
@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Find all expenses for a group
    List<Expense> findByGroupId(Long groupId);

    // Find all expenses paid by a user
    List<Expense> findByPaidBy(Long paidBy);

    // Find expense by ID
    Optional<Expense> findById(Long id);

    // Custom query: total expenses for a group
    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.groupId = ?1")
    BigDecimal getTotalExpensesForGroup(Long groupId);
}
