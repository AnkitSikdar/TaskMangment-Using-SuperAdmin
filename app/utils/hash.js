import crypto from 'crypto';
export function randomId(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}
