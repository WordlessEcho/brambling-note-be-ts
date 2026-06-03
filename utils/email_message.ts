const getRegisterMessage = (email: string, name: string, token: string) => ({
  from: `${process.env.APP_NAME} <${process.env.EMAIL}>`,
  to: `${name} <${email}>`,
  subject: `完成${process.env.APP_NAME}的账号注册`,
  html: `
    ${name}，您好！<br />
    感谢您注册${process.env.APP_NAME}，请点击下列链接完成注册：<br />
    ${process.env.BASE_URL}/api/email/verify/${token}
  `
})

export { getRegisterMessage }
