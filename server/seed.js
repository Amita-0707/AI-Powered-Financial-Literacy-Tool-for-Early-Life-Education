const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Module = require('./models/Module');
const Question = require('./models/Question');
const User = require('./models/User');
const Scenario = require('./models/Scenario');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/finlit');

const scenarios = [
  {
    title: 'Monthly Budget Challenge',
    description: 'You earn ₹15,000/month. Make 5 financial decisions to see how much you can save.',
    income: 15000,
    steps: [
      {
        step: 1,
        situation: 'Rent and utilities are due. You have ₹5,000 for rent.',
        choices: [
          { text: 'Pay on time', impact: 10, balanceImpact: -5000, consequence: 'Good start! Your credit score stays healthy.' },
          { text: 'Pay half, spend rest on a party', impact: -5, balanceImpact: -2500, consequence: 'Risky! Late fees will apply next month.' },
          { text: 'Borrow from a friend to pay', impact: 5, balanceImpact: 0, consequence: 'Rent paid, but you owe someone now.' }
        ]
      },
      {
        step: 2,
        situation: 'You need groceries for the month.',
        choices: [
          { text: 'Buy essentials only (₹2,000)', impact: 10, balanceImpact: -2000, consequence: 'Smart saving!' },
          { text: 'Buy branded items and snacks (₹4,000)', impact: 5, balanceImpact: -4000, consequence: 'Delicious, but expensive.' },
          { text: 'Eat out every day', impact: -10, balanceImpact: -6000, consequence: 'Your budget is bleeding.' }
        ]
      },
      {
        step: 3,
        situation: 'Your friend is having a birthday party at an expensive restaurant.',
        choices: [
          { text: 'Go and spend ₹1,500 on dinner and gift', impact: -5, balanceImpact: -1500, consequence: 'Social life is good, but wallet is lighter.' },
          { text: 'Suggest a cheaper alternative', impact: 5, balanceImpact: -500, consequence: 'True friends understand financial goals.' },
          { text: 'Politely decline and stay home', impact: 10, balanceImpact: 0, consequence: 'Maximum savings, but you missed the fun.' }
        ]
      },
      {
        step: 4,
        situation: 'You see a sale on your favorite brand of shoes.',
        choices: [
          { text: 'Buy them now (₹3,000)', impact: -10, balanceImpact: -3000, consequence: 'Impulse buy! Do you really need them?' },
          { text: 'Wait for next month', impact: 5, balanceImpact: 0, consequence: 'Delayed gratification is key.' },
          { text: 'Ignore the sale', impact: 10, balanceImpact: 0, consequence: 'You saved ₹3,000 today!' }
        ]
      },
      {
        step: 5,
        situation: 'You have some extra money at the end of the month.',
        choices: [
          { text: 'Put it in a savings account', impact: 15, balanceImpact: 0, consequence: 'Building your emergency fund!' },
          { text: 'Invest in a small mutual fund', impact: 20, balanceImpact: -2000, consequence: 'Making your money work for you.' },
          { text: 'Treat yourself to a movie', impact: 0, balanceImpact: -500, consequence: 'Balance is good, but saving is better.' }
        ]
      }
    ]
  },
  {
    title: 'Emergency Fund Emergency',
    description: 'Your car broke down and you need ₹10,000 for repairs. How will you handle it?',
    income: 20000,
    steps: [
      {
        step: 1,
        situation: 'The mechanic says it will cost ₹10,000. You have ₹15,000 in your savings.',
        choices: [
          { text: 'Use savings to pay in full', impact: 15, balanceImpact: -10000, consequence: 'That is what an emergency fund is for!' },
          { text: 'Put it on a credit card', impact: -5, balanceImpact: 0, consequence: 'High interest will hurt you later.' },
          { text: 'Try to fix it yourself (Risky)', impact: 0, balanceImpact: -2000, consequence: 'You spent ₹2,000 on tools but still need a pro.' }
        ]
      }
    ]
  }
];

const modules = [
  {
    title: 'Budgeting 101',
    topic: 'Budgeting',
    description: 'Learn the fundamentals of managing your money and creating your first budget.',
    content: '# Budgeting Basics\n\nBudgeting is the process of creating a plan to spend your money. This spending plan is called a budget. Creating this spending plan allows you to determine in advance whether you will have enough money to do the things you need to do or would like to do.\n\n## Why is budgeting important?\n- Helps you keep your eye on the prize\n- Ensures you don\'t spend money you don\'t have\n- Leads to a happy retirement\n- Helps you prepare for emergencies',
    order: 1,
    points: 20
  },
  {
    title: 'The Art of Saving',
    topic: 'Saving',
    description: 'Discover effective strategies for building your savings and emergency fund.',
    content: '# Saving Money\n\nSaving money is the process of setting aside a portion of your current income for future use. It is a fundamental component of financial security and wealth building.\n\n## Types of Savings\n1. Emergency Fund\n2. Short-term goals\n3. Long-term goals (Retirement)',
    order: 2,
    points: 20
  },
  {
    title: 'Understanding Debt',
    topic: 'Debt',
    description: 'Master the difference between good and bad debt and how to manage it.',
    content: '# Managing Debt\n\nDebt is money borrowed by one party from another. Debt is used by many corporations and individuals as a method of making large purchases that they could not afford under normal circumstances.\n\n## Good Debt vs Bad Debt\n- **Good Debt:** Investing in your future (e.g., student loans, mortgages)\n- **Bad Debt:** High-interest debt for depreciating assets (e.g., credit card debt for consumer goods)',
    order: 3,
    points: 20
  },
  {
    title: 'Investing for Beginners',
    topic: 'Investing',
    description: 'An introductory guide to growing your wealth through smart investments.',
    content: '# Introduction to Investing\n\nInvesting is the act of allocating resources, usually money, with the expectation of generating an income or profit.\n\n## Common Investment Vehicles\n- Stocks\n- Bonds\n- Mutual Funds\n- Real Estate',
    order: 4,
    points: 30
  },
  {
    title: 'Tax Essentials',
    topic: 'Tax',
    description: 'Understand the basics of taxation and how it impacts your financial life.',
    content: '# Understanding Taxes\n\nTaxes are mandatory contributions levied on individuals or corporations by a government entity—whether local, regional, or national.\n\n## Types of Taxes\n- Income Tax\n- Sales Tax\n- Property Tax',
    order: 5,
    points: 30
  }
];

const questions = [
  // Budgeting
  {
    topic: 'Budgeting',
    questionText: 'What is the first step in creating a budget?',
    options: ['Spending money', 'Calculating income', 'Buying a car', 'Investing in stocks'],
    correctIndex: 1,
    explanation: 'You must know how much money you have coming in before you can plan how to spend it.'
  },
  {
    topic: 'Budgeting',
    questionText: 'What is the 50/30/20 rule?',
    options: ['50% needs, 30% wants, 20% savings', '50% wants, 30% needs, 20% savings', '50% savings, 30% needs, 20% wants', 'None of the above'],
    correctIndex: 0,
    explanation: 'The 50/30/20 rule is a popular budgeting method: 50% for needs, 30% for wants, and 20% for savings.'
  },
  {
    topic: 'Budgeting',
    questionText: 'Which of the following is a "fixed" expense?',
    options: ['Groceries', 'Rent', 'Movie tickets', 'Dining out'],
    correctIndex: 1,
    explanation: 'Rent is usually the same amount every month, making it a fixed expense.'
  },
  // Saving
  {
    topic: 'Saving',
    questionText: 'What is an emergency fund?',
    options: ['Money for a vacation', 'Money for a new phone', 'Money set aside for unexpected expenses', 'Money for retirement'],
    correctIndex: 2,
    explanation: 'An emergency fund is for unexpected events like medical bills or car repairs.'
  },
  {
    topic: 'Saving',
    questionText: 'How many months of expenses should an emergency fund ideally cover?',
    options: ['1 month', '3-6 months', '12 months', '24 months'],
    correctIndex: 1,
    explanation: 'Most financial experts recommend having 3 to 6 months of living expenses saved.'
  },
  // Debt
  {
    topic: 'Debt',
    questionText: 'Which of these is generally considered "bad debt"?',
    options: ['Mortgage', 'Student loan', 'High-interest credit card debt', 'Business loan'],
    correctIndex: 2,
    explanation: 'Credit card debt often has very high interest rates and is used for consumption.'
  },
  {
    topic: 'Debt',
    questionText: 'What is the "debt snowball" method?',
    options: ['Paying off the highest interest debt first', 'Paying off the smallest balance first', 'Ignoring debt until you have enough money', 'Consolidating all debt into one'],
    correctIndex: 1,
    explanation: 'The snowball method focuses on paying off the smallest debts first to build momentum.'
  },
  // Investing
  {
    topic: 'Investing',
    questionText: 'What is diversification?',
    options: ['Investing all money in one stock', 'Spreading investments across different assets', 'Saving money in a bank account', 'Paying off debt'],
    correctIndex: 1,
    explanation: 'Diversification reduces risk by not putting all your eggs in one basket.'
  },
  {
    topic: 'Investing',
    questionText: 'What is a stock?',
    options: ['A loan to a company', 'Ownership in a company', 'A type of bank account', 'A government bond'],
    correctIndex: 1,
    explanation: 'A stock represents a share of ownership in a corporation.'
  },
  // Tax
  {
    topic: 'Tax',
    questionText: 'What is income tax?',
    options: ['Tax on items you buy', 'Tax on money you earn', 'Tax on property you own', 'Tax on gifts'],
    correctIndex: 1,
    explanation: 'Income tax is levied by the government on the money individuals and businesses earn.'
  },
  {
    topic: 'Tax',
    questionText: 'Which document do employees in India use to see their tax deductions?',
    options: ['Form 16', 'PAN Card', 'Aadhar Card', 'Passport'],
    correctIndex: 0,
    explanation: 'Form 16 is a certificate issued by employers to employees detailing the tax deducted at source (TDS).'}
];

const seedDB = async () => {
  try {
    await Module.deleteMany({});
    await Question.deleteMany({});
    await Scenario.deleteMany({});
    await User.deleteMany({ email: 'admin@gmail.com' });

    await Module.insertMany(modules);
    await Question.insertMany(questions);
    await Scenario.insertMany(scenarios);

    // Create Admin User
    await User.create({
      name: 'Admin User',
      email: 'admin@gmail.com',
      password: 'admin@123', // Will be hashed by pre-save hook
      role: 'admin'
    });

    console.log('Database Seeded Successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
