import { HeadBucketCommand } from "@aws-sdk/client-s3";
import s3Client from "../config/s3.config.js";
import config from "../config/config.js";

const testS3Connection = async () => {
  try {
    console.log("Checking AWS S3 connection...");

    const command = new HeadBucketCommand({
      Bucket: config.AWS_S3_BUCKET,
    });

    await s3Client.send(command);

    console.log("S3 connection successful!");
    console.log("Bucket:", config.AWS_S3_BUCKET);
    console.log("Region:", config.AWS_REGION);
  } catch (error) {
    console.error("S3 connection failed!");
    console.error("Error:", error.name);
    console.error("Message:", error.message);
  }
};

testS3Connection();
