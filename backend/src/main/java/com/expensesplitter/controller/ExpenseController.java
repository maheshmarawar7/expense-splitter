package com.expensesplitter.controller;

import com.expensesplitter.dto.ApiResponse;
import com.expensesplitter.dto.ExpenseRequest;
import com.expensesplitter.entity.Expense;
import com.expensesplitter.entity.ExpenseSplit;
import com.expensesplitter.service.ExpenseService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * ExpenseController - handles expense-related REST APIs.
 *
 * Endpoints:
 *   POST   /api/expenses                          - Add a new expense (with equal split)
 *   GET    /api/expenses/group/{groupId}          - Get all expenses for a group
 *   GET    /api/expenses/{expenseId}              - Get expense by ID
 *   GET    /api/expenses/{expenseId}/splits       - Get splits for an expense
 *   PUT    /api/expenses/{expenseId}              - Update an expense
 *   DELETE /api/expenses/{expenseId}              - Delete an expense
 */
@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    /**
     * Add a new expense and split it equally among all group members.
     * Request body: { "groupId": 1, "description": "Electricity bill", "amount": 1200, "paidBy": 1 }
     */
    @PostMapping
    public ResponseEntity<?> addExpense(@RequestBody ExpenseRequest request) {
        try {
            Expense expense = expenseService.addExpense(
                    request.getGroupId(),
                    request.getDescription(),
                    request.getAmount(),
                    request.getPaidBy()
            );
            return ResponseEntity.ok(ApiResponse.success("Expense added successfully", expense));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get all expenses for a group.
     */
    @GetMapping("/group/{groupId}")
    public ResponseEntity<?> getExpensesByGroup(@PathVariable Long groupId) {
        try {
            List<Expense> expenses = expenseService.getExpensesByGroup(groupId);
            return ResponseEntity.ok(ApiResponse.success("Expenses fetched successfully", expenses));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get expense by ID.
     */
    @GetMapping("/{expenseId}")
    public ResponseEntity<?> getExpenseById(@PathVariable Long expenseId) {
        try {
            Expense expense = expenseService.getExpenseById(expenseId);
            return ResponseEntity.ok(ApiResponse.success("Expense fetched successfully", expense));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get all splits for an expense.
     */
    @GetMapping("/{expenseId}/splits")
    public ResponseEntity<?> getSplitsByExpense(@PathVariable Long expenseId) {
        try {
            List<ExpenseSplit> splits = expenseService.getSplitsByExpense(expenseId);
            return ResponseEntity.ok(ApiResponse.success("Splits fetched successfully", splits));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Update an expense (description, amount, paidBy) and recalculate splits.
     * Request body: { "description": "Updated bill", "amount": 1500, "paidBy": 1 }
     */
    @PutMapping("/{expenseId}")
    public ResponseEntity<?> updateExpense(
            @PathVariable Long expenseId,
            @RequestBody ExpenseRequest request) {
        try {
            Expense expense = expenseService.updateExpense(
                    expenseId,
                    request.getDescription(),
                    request.getAmount(),
                    request.getPaidBy()
            );
            return ResponseEntity.ok(ApiResponse.success("Expense updated successfully", expense));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Delete an expense and all its splits.
     */
    @DeleteMapping("/{expenseId}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long expenseId) {
        try {
            expenseService.deleteExpense(expenseId);
            return ResponseEntity.ok(ApiResponse.success("Expense deleted successfully", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
