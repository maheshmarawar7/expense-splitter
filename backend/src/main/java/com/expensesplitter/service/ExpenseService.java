package com.expensesplitter.service;

import com.expensesplitter.entity.Expense;
import com.expensesplitter.entity.ExpenseSplit;
import com.expensesplitter.entity.GroupMember;
import com.expensesplitter.repository.ExpenseRepository;
import com.expensesplitter.repository.ExpenseSplitRepository;
import com.expensesplitter.repository.GroupMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * ExpenseService - handles adding, editing, deleting expenses and calculating splits.
 *
 * Equal split logic:
 * - Total amount / number of group members = share per person
 * - Each member gets an ExpenseSplit record with their share
 */
@Service
@Transactional
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final GroupMemberRepository groupMemberRepository;

    public ExpenseService(ExpenseRepository expenseRepository,
                          ExpenseSplitRepository expenseSplitRepository,
                          GroupMemberRepository groupMemberRepository) {
        this.expenseRepository = expenseRepository;
        this.expenseSplitRepository = expenseSplitRepository;
        this.groupMemberRepository = groupMemberRepository;
    }

    /**
     * Add a new expense and split it equally among all group members.
     */
    public Expense addExpense(Long groupId, String description, BigDecimal amount, Long paidBy) {
        // Verify group exists and paidBy is a member
        List<GroupMember> members = groupMemberRepository.findByGroupId(groupId);
        if (members.isEmpty()) {
            throw new RuntimeException("Group has no members");
        }

        boolean isMember = members.stream()
                .anyMatch(m -> m.getUserId().equals(paidBy));
        if (!isMember) {
            throw new RuntimeException("User is not a member of this group");
        }

        // Create the expense
        Expense expense = new Expense(groupId, description, amount, paidBy);
        Expense savedExpense = expenseRepository.save(expense);

        // Calculate equal split per person
        int memberCount = members.size();
        BigDecimal sharePerPerson = amount
                .divide(BigDecimal.valueOf(memberCount), 2, RoundingMode.HALF_UP);

        // Create an ExpenseSplit for each member
        for (GroupMember member : members) {
            ExpenseSplit split = new ExpenseSplit(savedExpense.getId(), member.getUserId(), sharePerPerson);
            expenseSplitRepository.save(split);
        }

        return savedExpense;
    }

    /**
     * Get all expenses for a group.
     */
    public List<Expense> getExpensesByGroup(Long groupId) {
        return expenseRepository.findByGroupId(groupId);
    }

    /**
     * Get expense by ID.
     */
    public Expense getExpenseById(Long expenseId) {
        return expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found with id: " + expenseId));
    }

    /**
     * Update an expense (description, amount, paidBy) and recalculate splits.
     */
    public Expense updateExpense(Long expenseId, String description, BigDecimal amount, Long paidBy) {
        Expense expense = getExpenseById(expenseId);

        // Validate paidBy is a member of the group
        List<GroupMember> members = groupMemberRepository.findByGroupId(expense.getGroupId());
        boolean isMember = members.stream()
                .anyMatch(m -> m.getUserId().equals(paidBy));
        if (!isMember) {
            throw new RuntimeException("User is not a member of this group");
        }

        // Update fields
        expense.setDescription(description);
        expense.setAmount(amount);
        expense.setPaidBy(paidBy);
        Expense savedExpense = expenseRepository.save(expense);

        // Delete old splits and create new ones
        expenseSplitRepository.deleteByExpenseId(expenseId);

        BigDecimal sharePerPerson = amount
                .divide(BigDecimal.valueOf(members.size()), 2, RoundingMode.HALF_UP);

        for (GroupMember member : members) {
            ExpenseSplit split = new ExpenseSplit(savedExpense.getId(), member.getUserId(), sharePerPerson);
            expenseSplitRepository.save(split);
        }

        return savedExpense;
    }

    /**
     * Delete an expense and all its splits.
     */
    public void deleteExpense(Long expenseId) {
        Expense expense = getExpenseById(expenseId);
        expenseSplitRepository.deleteByExpenseId(expenseId);
        expenseRepository.delete(expense);
    }

    /**
     * Get all splits for an expense.
     */
    public List<ExpenseSplit> getSplitsByExpense(Long expenseId) {
        return expenseSplitRepository.findByExpenseId(expenseId);
    }
}
