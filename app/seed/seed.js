import dotenv from 'dotenv';
dotenv.config();

import connectDB from '../config/db.js';
import Role from '../models/Role.js';
import User from '../models/User.js';

await connectDB();

async function seed() {
  const roleNames = ['Super Admin', 'Admin', 'Manager', 'Employee'];
  const existing = await Role.find({ name: { $in: roleNames } });
  const missing = roleNames.filter(n => !existing.find(e => e.name === n));
  if (missing.length) {
    await Role.insertMany(missing.map(name => ({ name })));
    console.log('Inserted roles:', missing);
  } else {
    console.log('Roles already exist');
  }

  const saRole = await Role.findOne({ name: 'Super Admin' });
  const saEmail = 'superadmin@task.local';
  let sa = await User.findOne({ email: saEmail });
  if (!sa) {
    sa = await User.create({
      name: 'Super Admin',
      email: saEmail,
      password: 'SuperAdmin@123',
      role: saRole._id,
      isActive: true
    });
    console.log('Created default Super Admin:', saEmail, '(password: SuperAdmin@123)');
  } else {
    console.log('Default Super Admin exists:', saEmail);
  }

  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
