// Hardcoded users (allowed by the brief). Every account uses the same password.
export const PASSWORD = 'crystal123';

export const MANAGER = { id: 'm1', name: 'Anita Sharma', email: 'manager@crystal.com', role: 'manager' };

const NAMES = [
  'Aarav Mehta', 'Diya Nair', 'Rohan Das', 'Sneha Iyer', 'Kabir Singh',
  'Ananya Roy', 'Vikram Joshi', 'Isha Kapoor', 'Arjun Reddy', 'Meera Pillai',
  'Rahul Verma', 'Tanvi Shah', 'Siddharth Bose', 'Pooja Menon', 'Aditya Rao',
  'Nisha Gupta', 'Karan Malhotra', 'Riya Sen', 'Dev Patel', 'Lavanya Krishnan',
];

export const EMPLOYEES = NAMES.map((name, i) => ({
  id: `e${i + 1}`,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@crystal.com`,
  role: 'employee',
}));

export const USERS = [MANAGER, ...EMPLOYEES];
