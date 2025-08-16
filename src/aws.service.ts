//
import {
  PutObjectCommand,
  S3Client,
  S3ServiceException,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Readable } from 'stream';
import { v4 as uuidv4 } from 'uuid';
import { FILE_RESIZE_LIMIT, RUNNING_ENV } from './constants';
import { getFileExtention, resizeImageBuffer } from './utils';
import { extractTextFromImage } from './utils/gemini';

const CURRENT_ENV = process.env.NODE_ENV || RUNNING_ENV.DEVELOPMENT;
console.log('Current Environment:', CURRENT_ENV);

interface Config {
  apiVersion: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  signatureVersion: string;
}

@Injectable()
export class AwsService {
  constructor(private readonly config: ConfigService) {}

  getS3Client() {
    const apiVersion = this.config.get('S3_API_VERSION');
    const accessKeyId = this.config.get('AWS_ACCESS_KEY');
    const secretAccessKey = this.config.get('AWS_SECRET_ACCESS_KEY');
    const region = this.config.get('S3_REGION');
    const signatureVersion = this.config.get('S3_SIGNATURE_VERSION');

    const s3Config: Config = {
      apiVersion: apiVersion,
      accessKeyId: accessKeyId,
      secretAccessKey: secretAccessKey,
      region: region,
      signatureVersion: signatureVersion,
    };
    return new S3Client(s3Config);
  }

  // 🔹 Delete file from S3 by URL
  async deleteFileByUrl(fileUrl: string) {
    try {
      const bucketName = this.config.get('S3_BUCKET_NAME');
      const client = this.getAwsclient();

      // Remove query params if present
      const cleanUrl = fileUrl.split('?')[0];

      // Example: https://bucket.s3.amazonaws.com/docs/myfile.png
      const bucketBaseUrl = `https://${bucketName}.s3.amazonaws.com/`;
      const keyName = cleanUrl.replace(bucketBaseUrl, '');

      await client.send(
        new DeleteObjectCommand({
          Bucket: bucketName,
          Key: keyName,
        }),
      );

      console.log(`Deleted file: ${keyName}`);
      return { success: true, keyName };
    } catch (error) {
      console.error('Error deleting file from S3:', error);
      throw error;
    }
  }

  async uploadSingleFile(file: any) {
    const fileExt = getFileExtention(file.originalname);
    return this.uploadFile(file, fileExt);
  }

  async uploadPassportAndExtractInfo(file: any) {
    const fileExt = getFileExtention(file.originalname);
    if (CURRENT_ENV !== RUNNING_ENV.PRODUCTION) {
      return this.uploadFile(file, fileExt);
    }
    const extractedJsonData = await extractTextFromImage(
      file.buffer,
      file.mimetype,
    );
    const uploaded = await this.uploadFile(file, fileExt);
    return { extractedJsonData, ...uploaded };
  }

  async uploadMultipleFiles(files: any) {
    const promisePayload = files.map((file: any) => {
      const fileExt = getFileExtention(file.originalname);
      return this.uploadFile(file, fileExt);
    });
    const res = await Promise.all(promisePayload);
    return res;
  }

  async uploadPhotoAndPassport(photo: any, passport: any) {
    let photoExt = '';
    let passportExt = '';
    const promisePayload = [];

    if (photo?.length) photoExt = getFileExtention(photo[0].originalname);
    if (passport?.length)
      passportExt = getFileExtention(passport[0].originalname);

    if (photoExt) promisePayload.push(this.uploadFile(photo[0], photoExt));
    if (passportExt)
      promisePayload.push(this.uploadFile(passport[0], passportExt));

    if (promisePayload.length === 0) return [];
    const res = await Promise.all(promisePayload);
    return res;
  }

  async uploadFile(file: any, fileExt: string) {
    const originalFileName = file.originalname.replace(/\s+/g, '_');
    const client = this.getAwsclient();
    const keyName = `docs/${uuidv4()}-file-${originalFileName}`;
    const bucketName = this.config.get('S3_BUCKET_NAME');
    const fileSizeInKB = Math.round(file.size / 1024);
    const bufferToUpload =
      fileSizeInKB > FILE_RESIZE_LIMIT
        ? await resizeImageBuffer(file.buffer, fileExt)
        : file.buffer;
    const fileStream = this.bufferToStream(bufferToUpload);

    try {
      const upload = new Upload({
        partSize: 5 * 1024 * 1024,
        queueSize: 2,
        client,
        params: {
          ContentType: file.mimetype || 'application/octet-stream',
          Bucket: bucketName,
          Key: keyName,
          Body: fileStream,
        },
      });

      upload.on('httpUploadProgress', (progress) => {
        console.log(`Uploaded: ${progress.loaded}/${progress.total}`);
      });

      const result = await upload.done();
      return { ...result, keyName };
    } catch (caught) {
      console.log('S3 upload Error:', caught);
      if (
        caught instanceof S3ServiceException &&
        caught.name === 'EntityTooLarge'
      ) {
        throw new Error('File too large!');
      } else if (caught instanceof S3ServiceException) {
        throw new Error('Error from S3 while uploading object');
      } else {
        throw caught;
      }
    }
  }

  bufferToStream(buffer: Buffer): Readable {
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    return readable;
  }

  getAwsclient() {
    const client = new S3Client({
      region: this.config.get('S3_REGION'),
      credentials: {
        accessKeyId: this.config.get('AWS_ACCESS_KEY'),
        secretAccessKey: this.config.get('AWS_SECRET_ACCESS_KEY'),
      },
    });
    return client;
  }

  async getAwsPutCommand(file: any, keyName: string) {
    const bucketName = this.config.get('S3_BUCKET_NAME');
    return new PutObjectCommand({
      ACL: 'public-read',
      ContentType: file.mimetype,
      Bucket: bucketName,
      Key: keyName,
      Body: file,
    });
  }
}
