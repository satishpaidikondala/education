import type { CoreCsSqlSchema } from '../types.js';

export const CORE_CS_SQL_SCHEMAS: CoreCsSqlSchema[] = [
  {
    schema_seed_id: 'schema_ecommerce_v1',
    title: 'E-Commerce Orders & Inventory (v1)',
    description:
      'Customers, orders, products, and line items designed to test LEFT JOINs, NULL coupon codes, and revenue rankings.',
    er_diagram_mermaid: `erDiagram
  customers ||--o{ orders : places
  orders ||--|{ order_items : contains
  products ||--o{ order_items : referenced_by`,
    ddl_sql: `CREATE TABLE customers (customer_id INT PRIMARY KEY, name TEXT, city TEXT, tier TEXT);
CREATE TABLE orders (order_id INT PRIMARY KEY, customer_id INT, status TEXT, total_amount NUMERIC, coupon_code TEXT);
CREATE TABLE products (product_id INT PRIMARY KEY, name TEXT, category TEXT, unit_price NUMERIC);`,
    sample_dataset: {
      indexedColumns: ['customer_id', 'order_id', 'status'],
      tables: {
        customers: [
          { customer_id: 1, name: 'Aarav', city: 'Bengaluru', tier: 'Gold' },
          { customer_id: 2, name: 'Diya', city: 'Pune', tier: 'Silver' },
          { customer_id: 3, name: 'Kabir', city: 'Hyderabad', tier: 'Gold' },
          { customer_id: 4, name: 'Meera', city: 'Chennai', tier: 'Bronze' },
        ],
        orders: [
          { order_id: 101, customer_id: 1, status: 'PAID', total_amount: 1200, coupon_code: 'SAVE10' },
          { order_id: 102, customer_id: 1, status: 'PAID', total_amount: 800, coupon_code: null },
          { order_id: 103, customer_id: 2, status: 'CANCELLED', total_amount: 950, coupon_code: null },
          { order_id: 104, customer_id: 3, status: 'PAID', total_amount: 1500, coupon_code: 'FEST20' },
        ],
        products: [
          { product_id: 10, name: 'Mechanical Keyboard', category: 'Peripherals', unit_price: 3500 },
          { product_id: 11, name: 'USB-C Hub', category: 'Peripherals', unit_price: 1800 },
          { product_id: 12, name: 'Laptop Stand', category: 'Ergonomics', unit_price: 1200 },
        ],
      },
    },
    edge_case_dataset: {
      indexedColumns: ['customer_id', 'order_id', 'status'],
      tables: {
        customers: [
          { customer_id: 1, name: 'Aarav', city: 'Bengaluru', tier: 'Gold' },
          { customer_id: 2, name: 'Diya', city: 'Pune', tier: 'Silver' },
          { customer_id: 3, name: 'Kabir', city: 'Hyderabad', tier: 'Gold' },
          { customer_id: 5, name: 'Riya', city: 'Delhi', tier: 'Silver' },
        ],
        orders: [
          { order_id: 101, customer_id: 1, status: 'PAID', total_amount: 1500, coupon_code: null },
          { order_id: 102, customer_id: 3, status: 'PAID', total_amount: 1500, coupon_code: 'VIP' },
          { order_id: 103, customer_id: 2, status: 'CANCELLED', total_amount: 500, coupon_code: null },
        ],
        products: [
          { product_id: 10, name: 'Mechanical Keyboard', category: 'Peripherals', unit_price: 3500 },
        ],
      },
    },
  },
  {
    schema_seed_id: 'schema_edtech_v1',
    title: 'EdTech Cohort & Submissions (v1)',
    description:
      'Learners, courses, enrollments, and graded quiz submissions featuring NULL scores and unattempted modules.',
    er_diagram_mermaid: `erDiagram
  students ||--o{ enrollments : joins
  courses ||--o{ enrollments : tracks
  students ||--o{ submissions : submits`,
    ddl_sql: `CREATE TABLE students (student_id INT PRIMARY KEY, full_name TEXT, branch TEXT);
CREATE TABLE courses (course_id INT PRIMARY KEY, title TEXT, track TEXT);
CREATE TABLE submissions (sub_id INT PRIMARY KEY, student_id INT, course_id INT, score INT);`,
    sample_dataset: {
      indexedColumns: ['student_id', 'course_id'],
      tables: {
        students: [
          { student_id: 1, full_name: 'Neha', branch: 'CSE' },
          { student_id: 2, full_name: 'Rohan', branch: 'ECE' },
          { student_id: 3, full_name: 'Sana', branch: 'CSE' },
        ],
        courses: [
          { course_id: 1, title: 'DSA Foundations', track: 'T1' },
          { course_id: 2, title: 'Live SQL Mastery', track: 'T4' },
        ],
        submissions: [
          { sub_id: 1, student_id: 1, course_id: 1, score: 92 },
          { sub_id: 2, student_id: 1, course_id: 2, score: 88 },
          { sub_id: 3, student_id: 2, course_id: 1, score: 75 },
          { sub_id: 4, student_id: 3, course_id: 2, score: null },
        ],
      },
    },
    edge_case_dataset: {
      indexedColumns: ['student_id', 'course_id'],
      tables: {
        students: [
          { student_id: 1, full_name: 'Neha', branch: 'CSE' },
          { student_id: 2, full_name: 'Rohan', branch: 'ECE' },
          { student_id: 4, full_name: 'Vikram', branch: 'ME' },
        ],
        courses: [
          { course_id: 1, title: 'DSA Foundations', track: 'T1' },
          { course_id: 2, title: 'Live SQL Mastery', track: 'T4' },
        ],
        submissions: [
          { sub_id: 1, student_id: 1, course_id: 1, score: 90 },
          { sub_id: 2, student_id: 2, course_id: 1, score: null },
        ],
      },
    },
  },
  {
    schema_seed_id: 'schema_banking_v1',
    title: 'Retail Banking Ledger & Branches (v1)',
    description:
      'Accounts, branches, and debit/credit ledger entries designed for aggregation and anomaly filtering.',
    er_diagram_mermaid: `erDiagram
  branches ||--o{ accounts : hosts
  accounts ||--o{ transactions : records`,
    ddl_sql: `CREATE TABLE branches (branch_id INT PRIMARY KEY, city TEXT);
CREATE TABLE accounts (account_id INT PRIMARY KEY, holder TEXT, branch_id INT, balance INT);
CREATE TABLE transactions (tx_id INT PRIMARY KEY, account_id INT, tx_type TEXT, amount INT);`,
    sample_dataset: {
      indexedColumns: ['account_id', 'branch_id'],
      tables: {
        branches: [
          { branch_id: 1, city: 'Mumbai' },
          { branch_id: 2, city: 'Bengaluru' },
        ],
        accounts: [
          { account_id: 201, holder: 'Ananya', branch_id: 1, balance: 45000 },
          { account_id: 202, holder: 'Karthik', branch_id: 1, balance: 12000 },
          { account_id: 203, holder: 'Pooja', branch_id: 2, balance: 68000 },
        ],
        transactions: [
          { tx_id: 1, account_id: 201, tx_type: 'CREDIT', amount: 15000 },
          { tx_id: 2, account_id: 201, tx_type: 'DEBIT', amount: 3000 },
          { tx_id: 3, account_id: 203, tx_type: 'CREDIT', amount: 22000 },
        ],
      },
    },
    edge_case_dataset: {
      indexedColumns: ['account_id', 'branch_id'],
      tables: {
        branches: [
          { branch_id: 1, city: 'Mumbai' },
          { branch_id: 2, city: 'Bengaluru' },
        ],
        accounts: [
          { account_id: 201, holder: 'Ananya', branch_id: 1, balance: 45000 },
          { account_id: 204, holder: 'Dormant', branch_id: 2, balance: 0 },
        ],
        transactions: [
          { tx_id: 1, account_id: 201, tx_type: 'CREDIT', amount: 5000 },
        ],
      },
    },
  },
  {
    schema_seed_id: 'schema_hr_payroll_v1',
    title: 'HR Payroll & Department Salaries (v1)',
    description:
      'Classic Top-N salaries per department schema featuring duplicate salary ties for DENSE_RANK() verification.',
    er_diagram_mermaid: `erDiagram
  departments ||--o{ employees : employs`,
    ddl_sql: `CREATE TABLE departments (dept_id INT PRIMARY KEY, dept_name TEXT);
CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name TEXT, dept_id INT, salary INT, manager_id INT);`,
    sample_dataset: {
      indexedColumns: ['dept_id', 'salary'],
      tables: {
        departments: [
          { dept_id: 10, dept_name: 'Engineering' },
          { dept_id: 20, dept_name: 'Product' },
        ],
        employees: [
          { emp_id: 1, emp_name: 'Max', dept_id: 10, salary: 90000, manager_id: null },
          { emp_id: 2, emp_name: 'Joe', dept_id: 10, salary: 85000, manager_id: 1 },
          { emp_id: 3, emp_name: 'Randy', dept_id: 10, salary: 85000, manager_id: 1 },
          { emp_id: 4, emp_name: 'Will', dept_id: 10, salary: 70000, manager_id: 1 },
          { emp_id: 5, emp_name: 'Janet', dept_id: 20, salary: 80000, manager_id: null },
          { emp_id: 6, emp_name: 'Sam', dept_id: 20, salary: 60000, manager_id: 5 },
        ],
      },
    },
    edge_case_dataset: {
      indexedColumns: ['dept_id', 'salary'],
      tables: {
        departments: [
          { dept_id: 10, dept_name: 'Engineering' },
          { dept_id: 20, dept_name: 'Product' },
          { dept_id: 30, dept_name: 'EmptyDept' },
        ],
        employees: [
          { emp_id: 1, emp_name: 'Max', dept_id: 10, salary: 90000, manager_id: null },
          { emp_id: 2, emp_name: 'Joe', dept_id: 10, salary: 90000, manager_id: 1 },
          { emp_id: 3, emp_name: 'Randy', dept_id: 10, salary: 75000, manager_id: 1 },
          { emp_id: 5, emp_name: 'Janet', dept_id: 20, salary: 80000, manager_id: null },
        ],
      },
    },
  },
];

export const CORE_CS_SCHEMA_MAP = new Map(
  CORE_CS_SQL_SCHEMAS.map((s) => [s.schema_seed_id, s])
);
