package com.expensesplitter;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point of the Spring Boot application.
 *
 * @SpringBootApplication is a combination of three annotations:
 * 1. @EnableAutoConfiguration - Spring Boot automatically configures beans based on classpath dependencies
 * 2. @ComponentScan - Scans for @Component, @Service, @Repository, @Controller in this package and sub-packages
 * 3. @SpringBootConfiguration - Marks this class as a source of bean definitions
 */
@SpringBootApplication
public class ExpenseSplitterApplication {

    public static void main(String[] args) {
        SpringApplication.run(ExpenseSplitterApplication.class, args);
    }
}
