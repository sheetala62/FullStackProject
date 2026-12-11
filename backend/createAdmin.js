/**
 * createAdmin.js
 * One-time script to insert an admin user directly into MongoDB.
 * The API cannot register admins, so this is the only safe way.
 *
 * Usage:
 *   Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env, then run:
 *
 *   node createAdmin.js
 *
 * The script is idempotent: it does nothing if an admin with that email
 * already exists.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!MONGO_URI) {
    console.error('❌  MONGO_URI is not set in .env');
    process.exit(1);
}

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('❌  ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    console.error('    Add them to backend/.env, then re-run this script.');
    process.exit(1);
}

async function createAdmin() {
    await mongoose.connect(MONGO_URI);
    console.log('✅  Connected to MongoDB');

    // Check whether this admin already exists
    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
        if (existing.role === 'admin') {
            console.log(`ℹ️   Admin ${ADMIN_EMAIL} already exists — nothing to do.`);
        } else {
            console.error(`❌  ${ADMIN_EMAIL} exists but has role "${existing.role}". Aborting.`);
        }
        await mongoose.disconnect();
        process.exit(0);
    }

    // Create the admin — the User pre-save hook hashes the password automatically
    await User.create({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: 'admin',
        isApproved: true,
    });

    console.log(`✅  Admin created: ${ADMIN_EMAIL}`);
    console.log('    You can now log in through the API with these credentials.');

    await mongoose.disconnect();
    process.exit(0);
}

createAdmin().catch((err) => {
    console.error('❌  Unexpected error:', err.message);
    process.exit(1);
});
