const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan'); 
const { v4: uuidv4 } = require('uuid');
const app = express();
const PORT = 3000;
app.use(bodyParser.json());
app.use(morgan('combined'));
let notifications = [];
app.post('/notifications', (req, res) => {
  const { title, message, type, recipientIds } = req.body;
  const notificationId = uuidv4();
  const newNotification = {
    id: notificationId,
    title,
    message,
    type,
    recipientIds,
    createdAt: new Date().toISOString(),
    isRead: false
  };
  notifications.push(newNotification);
  res.json({ status: 'success', notificationId });
});
app.get('/notifications', (req, res) => {
  const { studentId, isRead } = req.query;
  const studentIdNum = parseInt(studentId);
  let result = notifications.filter(n => {
    return Array.isArray(n.recipientIds) && n.recipientIds.includes(studentIdNum);
  });
  if (isRead !== undefined) {
    const readFlag = isRead === 'true';
    result = result.filter(n => n.isRead === readFlag);
  }
  res.json(result);
});
app.patch('/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  const notification = notifications.find(n => n.id === id);
  if (!notification) {
    return res.status(404).json({ status: 'error', message: 'Notification not found' });
  }
  notification.isRead = true;
  res.json({ status: 'success', id, isRead: true });
});
app.post('/notifications/bulk', (req, res) => {
  const { title, message, type, recipientIds } = req.body;
  const batchId = uuidv4();
  recipientIds.forEach(studentId => {
    notifications.push({
      id: uuidv4(),
      title,
      message,
      type,
      recipientIds: [studentId],
      createdAt: new Date().toISOString(),
      isRead: false
    });
  });
  res.json({ status: 'queued', batchId });
});
app.listen(PORT, () => {
  console.log(`Campus Notifications API running on http://localhost:${PORT}`);
});