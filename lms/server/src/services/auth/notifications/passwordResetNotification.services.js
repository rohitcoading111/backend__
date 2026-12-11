import transporter from "../../../config/mailer.js";

export const sendPasswordResetNotification = async (email) => {
  if (!email) return;

  try {
    await transporter.sendMail({
      to: email,
      subject: "Your password has been reset",
      text:
        "Your password was reset successfully. If you did not make this change, contact support immediately.",
      html: `
        <h2>Password Reset Successful</h2>
        <p>Your account password has been reset successfully.</p>
        <p>If you did not make this change, please contact support immediately.</p>
      `,
    });
  } catch (error) {
    console.error(
      "Password reset notification failed:",
      error.message
    );
  }
};
