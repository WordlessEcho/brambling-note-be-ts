const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  pool: true,
  host: 'smtp.yandex.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
})

module.exports = transporter
