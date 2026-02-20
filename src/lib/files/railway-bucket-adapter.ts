import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { UploadFileAdapter } from "./upload-file";

const s3 = new S3Client({
  region: process.env.REGION ?? "auto",
  endpoint: process.env.ENDPOINT,
  credentials: {
    accessKeyId: process.env.ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.SECRET_ACCESS_KEY ?? "",
  },
  forcePathStyle: true,
});

const BUCKET = process.env.BUCKET ?? "";

async function uploadToRailway(file: File, filePath: string) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: filePath,
      Body: buffer,
      ContentType: file.type,
    }),
  );

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: filePath,
    }),
    { expiresIn: 60 * 60 * 24 * 7 },
  );

  return url;
}

export const fileAdapter: UploadFileAdapter = {
  uploadFile: async (params) => {
    try {
      const { file, path } = params;
      const filePath = path ? `${path}/${file.name}` : file.name;
      const url = await uploadToRailway(file, filePath);

      return { error: null, data: { url } };
    } catch (error) {
      return {
        error:
          error instanceof Error ? error : new Error("Failed to upload file"),
        data: null,
      };
    }
  },
  uploadFiles: async (params) => {
    const promises = params.map(async (param) => {
      try {
        const filePath = param.path
          ? `${param.path}/${param.file.name}`
          : param.file.name;
        const url = await uploadToRailway(param.file, filePath);

        return { error: null, data: { url } };
      } catch (error) {
        return {
          error:
            error instanceof Error ? error : new Error("Failed to upload file"),
          data: null,
        };
      }
    });

    return Promise.all(promises);
  },
};
