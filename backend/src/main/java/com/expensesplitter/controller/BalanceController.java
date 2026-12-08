package com.expensesplitter.controller;

import com.expensesplitter.dto.ApiResponse;
import com.expensesplitter.service.BalanceService;
import com.expensesplitter.service.SettlementSuggestion;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * BalanceController - handles balance and settlement REST APIs.
 *
 * Endpoints:
 *   GET  /api/balances/user/{userId}/group/{groupId}    - Get user balance in a group
 *   GET  /api/balances/settlement/{groupId}             - Get settlement suggestions for a group
 *   GET  /api/balances/total/{groupId}                  - Get total group expenses
 *
 * Example settlement:
 *   Rahul pays ₹1200, Amit pays ₹600, Mahesh pays ₹0. Total = ₹1800.
 *   Equal share = ₹600 each.
 *   Suggestion: Mahesh pays Rahul ₹600.
 */
@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/balances")
public class BalanceController {

    private final BalanceService balanceService;

    public BalanceController(BalanceService balanceService) {
        this.balanceService = balanceService;
    }

    /**
     * Get balance summary for a user in a specific group.
     * Returns totalPaid, totalOwed, and netBalance.
     * Positive netBalance = others owe this user.
     * Negative netBalance = this user owes others.
     */
    @GetMapping("/user/{userId}/group/{groupId}")
    public ResponseEntity<?> getUserBalanceInGroup(
            @PathVariable Long userId,
            @PathVariable Long groupId) {
        try {
            var summary = balanceService.getUserBalanceInGroup(userId, groupId);
            return ResponseEntity.ok(ApiResponse.success("Balance fetched successfully", summary));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get settlement suggestions for a group.
     * Returns a list of who should pay whom and how much.
     */
    @GetMapping("/settlement/{groupId}")
    public ResponseEntity<?> getSettlementSuggestions(@PathVariable Long groupId) {
        try {
            List<SettlementSuggestion> suggestions =
                    balanceService.getSettlementSuggestions(groupId);
            return ResponseEntity.ok(ApiResponse.success("Settlement suggestions fetched successfully", suggestions));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Get total expenses for a group.
     */
    @GetMapping("/total/{groupId}")
    public ResponseEntity<?> getTotalGroupExpenses(@PathVariable Long groupId) {
        try {
            BigDecimal total = balanceService.getTotalGroupExpenses(groupId);
            return ResponseEntity.ok(ApiResponse.success("Total expenses fetched successfully", Map.of("total", total)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
