import transporter from "../config/mailer.js";
import config from "../config/config.js";

export const sendSoftwarePackageRequestEmail = async ({
  name,
  email,
  phone,
  packageName,
  packagePrice,
  message,
}) => {
  try {
    const requestTime = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    // User confirmation email
    await transporter.sendMail({
      to: email,
      subject: "Software Development Request Received",
      text: `
Hi ${name},

Thank you for contacting LearnHub for your software development project.

We have successfully received your request.

Package: ${packageName}
Price: ${packagePrice ?? "To be discussed"}
Message: ${message || "No additional message"}

Our team will review your request and contact you soon.

Request time: ${requestTime}

Regards,
LearnHub Team
      `.trim(),
      html: `
        <h2>Request Received Successfully</h2>
        <p>Hi ${name},</p>
        <p>Thank you for contacting LearnHub for your software development project.</p>
        <p>We have successfully received your request.</p>

        <p><strong>Package:</strong> ${packageName}</p>
        <p><strong>Price:</strong> ${packagePrice ?? "To be discussed"}</p>
        <p><strong>Message:</strong> ${message || "No additional message"}</p>

        <p>Our team will review your request and contact you soon.</p>
        <p><strong>Request time:</strong> ${requestTime}</p>

        <p>Regards,<br/>LearnHub Team</p>
      `,
    });

    // Admin notification email
    await transporter.sendMail({
      to: "rp538220@gmail.com",
      subject: `New Software Package Request - ${packageName}`,
      text: `
A new software development package request has been submitted.

Customer Details:

Name: ${name}
Email: ${email}
Phone: ${phone}

Package: ${packageName}
Price: ${packagePrice ?? "To be discussed"}

Message: ${message || "No additional message"}

Request time: ${requestTime}
      `.trim(),
      html: `
        <h2>New Software Development Request</h2>
        <p>A new package request has been submitted.</p>

        <h3>Customer Details</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>

        <h3>Package Details</h3>
        <p><strong>Package:</strong> ${packageName}</p>
        <p><strong>Price:</strong> ${packagePrice ?? "To be discussed"}</p>

        <h3>Message</h3>
        <p>${message || "No additional message"}</p>

        <p><strong>Request time:</strong> ${requestTime}</p>
      `,
    });

    console.log("Software package request emails sent successfully");
  } catch (error) {
    console.error("Software package request email failed:", error.message);
  }
};