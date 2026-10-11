// Asynchronous notification path (report section 3.3): callers fire and
// forget — email latency or SMTP failure never blocks or fails a booking.
const nodemailer = require('nodemailer');
const { Notification, User } = require('../models');

function buildTransport() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 1025),
      secure: false,
    });
  }
  // Dev fallback: render emails to the console instead of sending.
  return nodemailer.createTransport({ jsonTransport: true });
}

const transport = buildTransport();

async function notify(userId, type, message) {
  // In-app notification row is created synchronously (cheap, same DB txn scope
  // not required); the email leg runs detached.
  const notification = await Notification.create({
    userId,
    type,
    channel: 'email',
    status: 'pending',
    message,
  });

  if (process.env.NODE_ENV === 'test') return notification;

  setImmediate(async () => {
    try {
      const user = await User.findByPk(userId);
      const info = await transport.sendMail({
        from: process.env.MAIL_FROM || 'noreply@medibook.local',
        to: user.email,
        subject: `MediBook: ${type.replace(/_/g, ' ')}`,
        text: message,
      });
      if (transport.transporter && transport.transporter.name === 'JSONTransport') {
        console.log('[email:dev]', info.message);
      }
      await notification.update({ status: 'sent', sentAt: new Date() });
    } catch (err) {
      console.error('[email:failed]', err.message);
      await notification.update({ status: 'failed' }).catch((updateError) => {
        console.error('[notification:status-update-failed]', updateError);
      });
    }
  });

  return notification;
}

async function listForUser(userId) {
  return Notification.findAll({
    where: { userId },
    order: [['createdAt', 'DESC']],
    limit: 20,
  });
}

module.exports = { notify, listForUser };
