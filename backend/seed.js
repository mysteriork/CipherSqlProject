
require('dotenv').config();
const mongoose = require('mongoose');
const Assignment = require('./models/Assignment');

const sampleAssignments = [
  {
    title: 'Find All Employees',
    difficulty: 'Easy',
    description: 'Retrieve all records from the employees table.',
    question: 'Write a SQL query to select all columns and rows from the employees table.',
    sampleTables: [
      {
        tableName: 'employees',
        columns: [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'name', dataType: 'TEXT' },
          { columnName: 'department', dataType: 'TEXT' },
          { columnName: 'salary', dataType: 'REAL' }
        ],
        rows: [
          { id: 1, name: 'Alice Johnson', department: 'Engineering', salary: 85000 },
          { id: 2, name: 'Bob Smith', department: 'Marketing', salary: 72000 },
          { id: 3, name: 'Carol White', department: 'Engineering', salary: 91000 },
          { id: 4, name: 'David Brown', department: 'HR', salary: 65000 },
          { id: 5, name: 'Eve Davis', department: 'Marketing', salary: 78000 }
        ]
      }
    ],
    expectedOutput: {
      type: 'table',
      value: [
        { id: 1, name: 'Alice Johnson', department: 'Engineering', salary: 85000 },
        { id: 2, name: 'Bob Smith', department: 'Marketing', salary: 72000 },
        { id: 3, name: 'Carol White', department: 'Engineering', salary: 91000 },
        { id: 4, name: 'David Brown', department: 'HR', salary: 65000 },
        { id: 5, name: 'Eve Davis', department: 'Marketing', salary: 78000 }
      ]
    }
  },
  {
    title: 'Count Engineers',
    difficulty: 'Easy',
    description: 'Count how many employees work in the Engineering department.',
    question: 'Write a SQL query to count the number of employees in the "Engineering" department.',
    sampleTables: [
      {
        tableName: 'employees',
        columns: [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'name', dataType: 'TEXT' },
          { columnName: 'department', dataType: 'TEXT' },
          { columnName: 'salary', dataType: 'REAL' }
        ],
        rows: [
          { id: 1, name: 'Alice Johnson', department: 'Engineering', salary: 85000 },
          { id: 2, name: 'Bob Smith', department: 'Marketing', salary: 72000 },
          { id: 3, name: 'Carol White', department: 'Engineering', salary: 91000 },
          { id: 4, name: 'David Brown', department: 'HR', salary: 65000 },
          { id: 5, name: 'Eve Davis', department: 'Marketing', salary: 78000 }
        ]
      }
    ],
    expectedOutput: { type: 'count', value: 2 }
  },
  {
    title: 'Top Earners by Department',
    difficulty: 'Medium',
    description: 'Find the highest salary in each department.',
    question: 'Write a SQL query to find the maximum salary for each department. Return department and max_salary columns, ordered by max_salary descending.',
    sampleTables: [
      {
        tableName: 'employees',
        columns: [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'name', dataType: 'TEXT' },
          { columnName: 'department', dataType: 'TEXT' },
          { columnName: 'salary', dataType: 'REAL' }
        ],
        rows: [
          { id: 1, name: 'Alice Johnson', department: 'Engineering', salary: 85000 },
          { id: 2, name: 'Bob Smith', department: 'Marketing', salary: 72000 },
          { id: 3, name: 'Carol White', department: 'Engineering', salary: 91000 },
          { id: 4, name: 'David Brown', department: 'HR', salary: 65000 },
          { id: 5, name: 'Eve Davis', department: 'Marketing', salary: 78000 }
        ]
      }
    ],
    expectedOutput: {
      type: 'table',
      value: [
        { department: 'Engineering', max_salary: 91000 },
        { department: 'Marketing', max_salary: 78000 },
        { department: 'HR', max_salary: 65000 }
      ]
    }
  },
  {
    title: 'Orders with Customer Names',
    difficulty: 'Medium',
    description: 'Join orders with customers to get meaningful order data.',
    question: 'Write a SQL query to join the customers and orders tables. Return customer name, order_date, and amount for all orders, ordered by amount descending.',
    sampleTables: [
      {
        tableName: 'customers',
        columns: [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'name', dataType: 'TEXT' },
          { columnName: 'email', dataType: 'TEXT' }
        ],
        rows: [
          { id: 1, name: 'Lena Park', email: 'lena@example.com' },
          { id: 2, name: 'Marcus Webb', email: 'marcus@example.com' },
          { id: 3, name: 'Priya Nair', email: 'priya@example.com' }
        ]
      },
      {
        tableName: 'orders',
        columns: [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'customer_id', dataType: 'INTEGER' },
          { columnName: 'order_date', dataType: 'TEXT' },
          { columnName: 'amount', dataType: 'REAL' }
        ],
        rows: [
          { id: 1, customer_id: 1, order_date: '2024-01-10', amount: 250.00 },
          { id: 2, customer_id: 2, order_date: '2024-01-15', amount: 980.50 },
          { id: 3, customer_id: 1, order_date: '2024-02-01', amount: 125.75 },
          { id: 4, customer_id: 3, order_date: '2024-02-10', amount: 540.00 }
        ]
      }
    ],
    expectedOutput: {
      type: 'table',
      value: [
        { name: 'Marcus Webb', order_date: '2024-01-15', amount: 980.50 },
        { name: 'Priya Nair', order_date: '2024-02-10', amount: 540.00 },
        { name: 'Lena Park', order_date: '2024-01-10', amount: 250.00 },
        { name: 'Lena Park', order_date: '2024-02-01', amount: 125.75 }
      ]
    }
  },
  {
    title: 'Students Above Average Score',
    difficulty: 'Hard',
    description: 'Use a subquery to find students scoring above the class average.',
    question: 'Write a SQL query to find all students whose score is above the average score of all students. Return name and score, ordered by score descending.',
    sampleTables: [
      {
        tableName: 'students',
        columns: [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'name', dataType: 'TEXT' },
          { columnName: 'score', dataType: 'REAL' },
          { columnName: 'grade', dataType: 'TEXT' }
        ],
        rows: [
          { id: 1, name: 'Arjun Mehta', score: 92, grade: 'A' },
          { id: 2, name: 'Sophie Turner', score: 74, grade: 'C' },
          { id: 3, name: 'Chen Wei', score: 88, grade: 'B' },
          { id: 4, name: 'Fatima Al-Zahra', score: 65, grade: 'D' },
          { id: 5, name: 'Lucas Oliveira', score: 97, grade: 'A' },
          { id: 6, name: 'Nina Petrova', score: 81, grade: 'B' }
        ]
      }
    ],
    expectedOutput: {
      type: 'table',
      value: [
        { name: 'Lucas Oliveira', score: 97 },
        { name: 'Arjun Mehta', score: 92 },
        { name: 'Chen Wei', score: 88 },
        { name: 'Nina Petrova', score: 81 }
      ]
    }
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Assignment.deleteMany({});
    const inserted = await Assignment.insertMany(sampleAssignments);
    console.log(`✅ Seeded ${inserted.length} assignments`);

    await mongoose.disconnect();
    console.log('Done!');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
