package com.expensesplitter.repository;

import com.expensesplitter.entity.ExpenseSplit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

/**
 * ExpenseSplitRepository - handles database operations for ExpenseSplit entity.
 */
@Repository
public interface ExpenseSplitRepository extends JpaRepository<ExpenseSplit, Long> {

    // Find all splits for an expense
    List<ExpenseSplit> findByExpenseId(Long expenseId);

    // Find all splits for a user (shares they owe across all expenses)
    List<ExpenseSplit> findByUserId(Long userId);

    // Delete all splits for an expense (used when updating/deleting an expense)
    @Modifying
    @Transactional
    @Query("DELETE FROM ExpenseSplit es WHERE es.expenseId = ?1")
    void deleteByExpenseId(Long expenseId);

    // Custom query: total amount a user owes across all expenses
    @Query("SELECT COALESCE(SUM(es.amount), 0) FROM ExpenseSplit es WHERE es.userId = ?1")
    BigDecimal getTotalOwedByUser(Long userId);

    // Custom query: total splits for a user in a specific group
    @Query("SELECT es FROM ExpenseSplit es JOIN es.expense e WHERE es.userId = ?1 AND e.groupId = ?2")
    List<ExpenseSplit> findByUserIdAndGroupId(Long userId, Long groupId);
}
