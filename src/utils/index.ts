import { parseString } from 'xml2js';
import * as sharp from 'sharp';

export const formatToISODate = (inputDate: string) => {
  return new Date(inputDate).toISOString();
};

export const extractSubmissionId = (submissionStr: string) => {
  const match = submissionStr.match(/ORDER_ID=([\w-]+)/);
  if (match) return match[1];
  throw new Error('Submission ID not found in order description');
};

export const extractUserId = (inputString: string) => {
  const match = inputString.match(/USER_ID=([\w-]+)/);
  if (match) return match[1];
  return null;
};

export const extractReferenceNumber = (inputString: string) => {
  const match = inputString.match(/REFERENCE_NUMBER=([\w-]+)/);
  if (match) return match[1];
  return null;
};

export const splitFullName = (fullName: string) => {
  const nameParts = fullName.trim().split(/\s+/);

  // Handle cases
  const firstName = nameParts[0];
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : null;

  return {
    firstName,
    lastName,
  };
};

export const getFileExtention = (fileName: string) => {
  return fileName.split('.').pop();
};

export const capitalizeFirstLetter = (inputData: string) => {
  if (!inputData) return '';
  return inputData.charAt(0).toUpperCase() + inputData.slice(1).toLowerCase();
};

export const uniqueDestinations = (destinations: any[]) => {
  const uniqueDestinations = destinations.filter(
    (currentItem: any, currentIndex, array) => {
      // Check if the current destinationCountry is the first occurrence in the array
      const firstOccurrenceIndex = array.findIndex(
        (item: any) =>
          item.destinationCountry === currentItem.destinationCountry,
      );
      return currentIndex === firstOccurrenceIndex;
    },
  );
  return uniqueDestinations;
};

export const convertXmlToJson = (xmlData: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    parseString(xmlData, { explicitArray: false }, (err: any, result: any) => {
      if (err) {
        reject('Error parsing XML: ' + err);
      } else {
        resolve(result);
      }
    });
  });
};

export const createNabilPaymentUrl = (orderData: any) => {
  return `${orderData.URL}?ORDERID=${orderData.OrderID}&SESSIONID=${orderData.SessionID}`;
};

export const generateUniqueId = () => {
  const timestamp = Date.now().toString().slice(-6); // Get last 6 digits of timestamp
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase(); // 6-char random string
  return `AV-${timestamp}${randomPart}`;
};

export const generateSlug = (text: string) => {
  return text
    .toLowerCase() // Convert to lowercase
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters
    .trim() // Trim spaces at start and end
    .replace(/\s+/g, '-'); // Convert spaces to dashes
};

export const resizeImageBuffer = (buffer: Buffer, fileExt: string) => {
  const format = fileExt.toLowerCase();
  const transformer = sharp(buffer).resize({
    width: 800,
    withoutEnlargement: true,
  });

  if (format === 'webp') return transformer.webp({ quality: 75 }).toBuffer();
  if (format === 'png') return transformer.png({ quality: 80 }).toBuffer();
  return transformer.jpeg({ quality: 80 }).toBuffer();
};
