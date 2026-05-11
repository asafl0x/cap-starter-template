'use strict';
const cds    = require('@sap/cds');
const crypto = require('node:crypto');
const audit  = require('./audit');

const SCRYPT_PARAMS = { N: 8192, r: 8, p: 1 };
const KEY_LEN       = 64;
const SALT_BYTES    = 16;

function _hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(SALT_BYTES);
    crypto.scrypt(password, salt, KEY_LEN, SCRYPT_PARAMS, (err, key) => {
      if (err) reject(err);
      else resolve(`${salt.toString('hex')}:${key.toString('hex')}`);
    });
  });
}

module.exports = class AdminService extends cds.ApplicationService {

  async init() {
    // Never return the password hash in reads
    this.after('READ', 'Users', rows => {
      for (const r of [rows].flat()) { if (r) delete r.passwordHash; }
    });

    this.on('CreateUser', async req => {
      const { username, password, displayName, email, role } = req.data;
      if (!username?.trim()) return req.error(400, 'Username is required');
      if (!password)         return req.error(400, 'Password is required');

      const { AppUser, AppUserRole } = cds.db.entities;
      const existing = await SELECT.one.from(AppUser).where({ username: username.trim() });
      if (existing) return req.error(409, `User "${username}" already exists`);

      const passwordHash = await _hashPassword(password);
      const userId = cds.utils.uuid();
      await INSERT.into(AppUser).entries({
        ID: userId,
        username:     username.trim(),
        passwordHash,
        displayName:  displayName?.trim() || username.trim(),
        email:        email?.trim() || null,
        isActive:     true,
      });
      if (role) {
        await INSERT.into(AppUserRole).entries({
          ID:      cds.utils.uuid(),
          user_ID: userId,
          role:    role.trim(),
        });
      }
      await audit.log({
        actor:      req.user?.id || 'unknown',
        entityType: 'User',
        entityKey:  userId,
        action:     'CREATE',
        description: `User created: ${username.trim()}${role ? ` (role: ${role})` : ''}`,
      });
      return true;
    });

    this.on('SetPassword', async req => {
      const { userId, password } = req.data;
      if (!userId)   return req.error(400, 'userId is required');
      if (!password) return req.error(400, 'Password is required');
      const passwordHash = await _hashPassword(password);
      const { AppUser } = cds.db.entities;
      const n = await UPDATE(AppUser, userId).with({ passwordHash });
      if (!n) return req.error(404, 'User not found');
      await audit.log({
        actor:      req.user?.id || 'unknown',
        entityType: 'User',
        entityKey:  userId,
        action:     'SET_PASSWORD',
        description: `Password changed for user ${userId}`,
      });
      return true;
    });

    await super.init();
  }
};
